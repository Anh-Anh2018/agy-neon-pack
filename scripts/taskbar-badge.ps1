param(
  [ValidateSet('start','done','debounce','clear','watch')]
  [string]$Action = 'done',
  [string]$SoundFile = '',
  [string]$Token = ''
)

$stateFile   = Join-Path $PSScriptRoot 'badge-count.txt'
$activeFile  = Join-Path $PSScriptRoot 'active-sessions.json'
$pendingFile = Join-Path $PSScriptRoot 'pending-token.txt'

function Read-ActiveCount {
  if (-not (Test-Path $activeFile)) { return 0 }
  try {
    $obj = Get-Content $activeFile -Raw | ConvertFrom-Json
    $now = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
    if (($now - [long]$obj.ts) -gt 900) { return 0 }
    return [Math]::Max(0, [int]$obj.count)
  } catch { return 0 }
}

function Write-ActiveCount([int]$n) {
  $val = [Math]::Max(0, $n)
  $json = @{ count = $val; ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds() } | ConvertTo-Json -Compress
  Set-Content -Path $activeFile -Value $json -Force
}

$code = @"
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Runtime.InteropServices;

public static class TaskbarBadge {
  [ComImport, Guid("ea1afb91-9e28-4b86-90e9-9e9f8a5eefaf"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface ITaskbarList3 {
    void HrInit();
    void AddTab(IntPtr hwnd);
    void DeleteTab(IntPtr hwnd);
    void ActivateTab(IntPtr hwnd);
    void SetActiveAlt(IntPtr hwnd);
    void MarkFullscreenWindow(IntPtr hwnd, [MarshalAs(UnmanagedType.Bool)] bool fFullscreen);
    void SetProgressValue(IntPtr hwnd, ulong ullCompleted, ulong ullTotal);
    void SetProgressState(IntPtr hwnd, int tbpFlags);
    void RegisterTab(IntPtr hwndTab, IntPtr hwndMDI);
    void UnregisterTab(IntPtr hwndTab);
    void SetTabOrder(IntPtr hwndTab, IntPtr hwndInsertBefore);
    void SetTabActive(IntPtr hwndTab, IntPtr hwndMDI, uint dwReserved);
    void ThumbBarAddButtons(IntPtr hwnd, uint cButtons, IntPtr pButtons);
    void ThumbBarUpdateButtons(IntPtr hwnd, uint cButtons, IntPtr pButtons);
    void ThumbBarSetImageList(IntPtr hwnd, IntPtr himl);
    void SetOverlayIcon(IntPtr hwnd, IntPtr hIcon, [MarshalAs(UnmanagedType.LPWStr)] string pszDescription);
    void SetThumbnailTooltip(IntPtr hwnd, [MarshalAs(UnmanagedType.LPWStr)] string pszTip);
    void SetThumbnailClip(IntPtr hwnd, IntPtr prcClip);
  }

  [ComImport, Guid("56fdf344-fd6d-11d0-958a-006097c9a090"), ClassInterface(ClassInterfaceType.None)]
  class TaskbarList {}

  [DllImport("user32.dll", SetLastError = true)]
  static extern bool DestroyIcon(IntPtr hIcon);

  [DllImport("user32.dll")]
  public static extern IntPtr GetForegroundWindow();

  public static void SetBadge(IntPtr hwnd, int count) {
    if (hwnd == IntPtr.Zero) return;
    var tb = (ITaskbarList3)new TaskbarList();
    tb.HrInit();
    if (count <= 0) {
      tb.SetOverlayIcon(hwnd, IntPtr.Zero, "");
      return;
    }
    using (var bmp = new Bitmap(32, 32))
    using (var g = Graphics.FromImage(bmp)) {
      g.SmoothingMode = SmoothingMode.AntiAlias;
      g.Clear(Color.Transparent);
      using (var brush = new LinearGradientBrush(new Rectangle(0, 0, 32, 32), Color.FromArgb(239, 68, 68), Color.FromArgb(168, 85, 247), 45f)) {
        g.FillEllipse(brush, 1, 1, 30, 30);
      }
      using (var pen = new Pen(Color.White, 2f)) {
        g.DrawEllipse(pen, 2, 2, 28, 28);
      }
      string text = count > 9 ? "9+" : count.ToString();
      using (var font = new Font("Segoe UI", text.Length > 1 ? 12f : 15f, FontStyle.Bold, GraphicsUnit.Pixel))
      using (var sf = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center }) {
        g.DrawString(text, font, Brushes.White, new RectangleF(0, 0, 32, 32), sf);
      }
      IntPtr hIcon = bmp.GetHicon();
      try {
        tb.SetOverlayIcon(hwnd, hIcon, "Completed: " + count);
      } finally {
        DestroyIcon(hIcon);
      }
    }
  }
}
"@

Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing

function Get-AntiHandles {
  @(Get-Process -Name 'Antigravity' -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | ForEach-Object { $_.MainWindowHandle })
}

function Clear-AllBadges {
  Set-Content -Path $stateFile -Value '0' -Force
  foreach ($h in (Get-AntiHandles)) {
    [TaskbarBadge]::SetBadge($h, 0)
  }
}

if ($Action -eq 'clear') {
  Write-ActiveCount 0
  Set-Content -Path $pendingFile -Value '' -Force
  Clear-AllBadges
  exit 0
}

if ($Action -eq 'start') {
  # Cancel any pending chime immediately because a new step/session just started
  Set-Content -Path $pendingFile -Value '' -Force
  $cur = Read-ActiveCount
  Write-ActiveCount ($cur + 1)
  Clear-AllBadges
  exit 0
}

if ($Action -eq 'watch') {
  for ($i = 0; $i -lt 2400; $i++) {
    Start-Sleep -Milliseconds 250
    $fg = [TaskbarBadge]::GetForegroundWindow()
    $handles = Get-AntiHandles
    if ($handles.Count -eq 0) { break }
    if ($handles -contains $fg) { Clear-AllBadges; break }
  }
  exit 0
}

if ($Action -eq 'done') {
  $remaining = (Read-ActiveCount) - 1
  Write-ActiveCount $remaining
  if ($remaining -gt 0) { exit 0 }

  # Debounce 3.5s: only chime + badge if NO new step/session starts within 3.5s
  $tok = [Guid]::NewGuid().ToString('N')
  Set-Content -Path $pendingFile -Value $tok -Force
  $args = @(
    '-NoProfile','-WindowStyle','Hidden','-ExecutionPolicy','Bypass',
    '-File', $PSCommandPath, '-Action', 'debounce', '-Token', $tok
  )
  if ($SoundFile) { $args += @('-SoundFile', $SoundFile) }
  Start-Process -WindowStyle Hidden -FilePath 'powershell.exe' -ArgumentList $args
  exit 0
}

if ($Action -eq 'debounce') {
  Start-Sleep -Milliseconds 3000
  if ((Read-ActiveCount) -gt 0) { exit 0 }
  $curTok = if (Test-Path $pendingFile) { (Get-Content $pendingFile -Raw).Trim() } else { '' }
  if (-not $Token -or $curTok -ne $Token) { exit 0 }

  $handles = Get-AntiHandles
  $fg = [TaskbarBadge]::GetForegroundWindow()
  $isFocused = ($handles -contains $fg)

  $player = $null
  if ($SoundFile -and (Test-Path $SoundFile)) {
    $player = New-Object System.Media.SoundPlayer $SoundFile
    $player.Load()
  }

  if ($isFocused) {
    Clear-AllBadges
    if ($player) { $player.PlaySync() }
    exit 0
  }

  $count = 0
  if (Test-Path $stateFile) { [void][int]::TryParse((Get-Content $stateFile -Raw).Trim(), [ref]$count) }
  $count = [Math]::Min(99, $count + 1)
  Set-Content -Path $stateFile -Value ([string]$count) -Force

  if ($player) { $player.Play() }
  foreach ($h in $handles) { [TaskbarBadge]::SetBadge($h, $count) }

  Start-Process -WindowStyle Hidden -FilePath 'powershell.exe' -ArgumentList @(
    '-NoProfile','-WindowStyle','Hidden','-ExecutionPolicy','Bypass',
    '-File', $PSCommandPath, '-Action', 'watch'
  )

  if ($player) { Start-Sleep -Milliseconds 480 }
}

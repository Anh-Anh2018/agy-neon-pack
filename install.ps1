$ErrorActionPreference = 'Stop'
$packRoot = $PSScriptRoot
$homeDir = $env:USERPROFILE

Write-Host "[1/4] Chep hinh nen 4K & video 60fps..." -ForegroundColor Cyan
$wpDir = Join-Path $homeDir 'Pictures\ObsidianPrism'
New-Item -ItemType Directory -Force -Path $wpDir | Out-Null
Copy-Item (Join-Path $packRoot 'assets\wallpapers\*') $wpDir -Force
$vidPath = Join-Path $wpDir 'obsidian_prism_live_60fps.mp4'

Write-Host "[2/4] Ap dung cau hinh Obsidian Prism (Dark + Viet hoa + Mascot + Prism Bubble + Custom CSS)..." -ForegroundColor Cyan
$prismDir = Join-Path $homeDir '.gemini\config\plugins\obsidian-prism'
New-Item -ItemType Directory -Force -Path $prismDir | Out-Null
Copy-Item (Join-Path $packRoot 'assets\config\config.json') $prismDir -Force
Copy-Item (Join-Path $packRoot 'assets\config\custom.css') $prismDir -Force

# Patch Obsidian Prism shortcut-flags.cjs so its native daemon also attaches to Antigravity IDE.exe
$sfPath = Join-Path $prismDir 'src\platform\shortcut-flags.cjs'
if (Test-Path $sfPath) {
  $sfRaw = Get-Content $sfPath -Raw
  $sfRaw = $sfRaw.Replace("return base === 'antigravity.exe';", "return base === 'antigravity.exe' || base === 'antigravity ide.exe';")
  $sfRaw = $sfRaw.Replace("baseImg === 'antigravity.exe' ||", "baseImg === 'antigravity.exe' ||`n    baseImg === 'antigravity ide.exe' ||")
  Set-Content -Path $sfPath -Value $sfRaw -Encoding UTF8 -NoNewline
  if (Get-Command node -ErrorAction SilentlyContinue) {
    $cdpJs = (Join-Path $prismDir 'cdp.js') -replace '\\','/'
    node -e "require('$cdpJs').ensureAntigravityShortcutsCdpFlag()" 2>$null
  }
}

Write-Host "[3/4] Gan hinh nen video 60fps vao Obsidian Prism..." -ForegroundColor Cyan
$wpSvc = Join-Path $prismDir 'vendor\wallpaper\wallpaper-service.mjs'
if ((Get-Command node -ErrorAction SilentlyContinue) -and (Test-Path $wpSvc)) {
  $wpSvcUrl = 'file:///' + ($wpSvc -replace '\\','/')
  $vidEsc = $vidPath -replace '\\','\\'
  node -e "import('$wpSvcUrl').then(m => { const p = m.resolveWallpaperConfigPath(); const cfg = m.createWallpaperService().getConfigSync(); const vid = '$vidEsc'; cfg.enabled = true; cfg.mediaPath = vid; cfg.path = vid; cfg.mediaType = 'video'; cfg.opacity = 0.48; cfg.blurPx = 1; cfg.dimOverlay = 0.35; cfg.slots.dark.source = { kind: 'local', builtinId: '', path: vid, steamId: '' }; cfg.slots.dark.exposure = 0.48; cfg.slots.dark.blurPx = 1; m.writeConfigFileAtomicSync(p, m.sanitizeStoredConfig(cfg)); })"
} else {
  Write-Host "  (Luu y: Hay cai Obsidian Prism truoc roi chay lai install.bat de tu gan video wallpaper)" -ForegroundColor Yellow
}

Write-Host "[4/4] Cai dat Hook am bao Sci-Fi + Badge so Taskbar (tu xoa khi xem)..." -ForegroundColor Cyan
$notifyDir = Join-Path $homeDir '.gemini\config\plugins\obsidian-prism-notify'
New-Item -ItemType Directory -Force -Path "$notifyDir\sfx","$notifyDir\scripts" | Out-Null
Copy-Item (Join-Path $packRoot 'assets\sfx\*') "$notifyDir\sfx\" -Force
Copy-Item (Join-Path $packRoot 'scripts\*') "$notifyDir\scripts\" -Force

$pluginJson = @{
  name = 'obsidian-prism-notify'
  version = '1.0.0'
  description = 'Sci-Fi completion chime & auto-clearing Taskbar badge for Antigravity'
} | ConvertTo-Json -Depth 4
Set-Content -Path (Join-Path $notifyDir 'plugin.json') -Value $pluginJson -Encoding UTF8

$playScript = Join-Path $notifyDir 'scripts\play-sfx.ps1'
$doneWav = Join-Path $notifyDir 'sfx\sfx-done.wav'
$badgeScript = Join-Path $notifyDir 'scripts\taskbar-badge.ps1'

$hooksObj = @{
  'obsidian-prism-notify' = @{
    PreInvocation = @(
      @{
        type = 'command'
        command = "powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$badgeScript`" -Action start"
        timeout = 5
      }
    )
    PostInvocation = @(
      @{
        type = 'command'
        command = "powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$badgeScript`" -Action done -SoundFile `"$doneWav`""
        timeout = 5
      }
    )
  }
} | ConvertTo-Json -Depth 6
Set-Content -Path (Join-Path $notifyDir 'hooks.json') -Value $hooksObj -Encoding UTF8

Write-Host "[5/5] Ap dung giao dien IDE (settings.json + Pets + Neon Ripple vao Antigravity IDE)..." -ForegroundColor Cyan
$ideSettingsSrc = Join-Path $packRoot 'ide\settings.json'
foreach ($dirName in @('Antigravity\User', 'Antigravity IDE\User')) {
  $ideUserDir = Join-Path $env:APPDATA $dirName
  $ideSettingsDst = Join-Path $ideUserDir 'settings.json'
  if (Test-Path $ideSettingsSrc) {
    New-Item -ItemType Directory -Force -Path $ideUserDir | Out-Null
    $incoming = Get-Content $ideSettingsSrc -Raw | ConvertFrom-Json
    $current = [ordered]@{}
    if (Test-Path $ideSettingsDst) {
      Copy-Item $ideSettingsDst "$ideSettingsDst.bak" -Force
      try {
        $parsed = Get-Content $ideSettingsDst -Raw | ConvertFrom-Json
        foreach ($p in $parsed.PSObject.Properties) { $current[$p.Name] = $p.Value }
      } catch {}
    }
    foreach ($p in $incoming.PSObject.Properties) { $current[$p.Name] = $p.Value }
    $current | ConvertTo-Json -Depth 10 | Set-Content -Path $ideSettingsDst -Encoding UTF8
  }
}

$wbDir = Join-Path $env:LOCALAPPDATA 'Programs\Antigravity IDE\resources\app\out\vs\code\electron-browser\workbench'
$prodJson = Join-Path $env:LOCALAPPDATA 'Programs\Antigravity IDE\resources\app\product.json'
if (Test-Path $wbDir) {
  Copy-Item (Join-Path $packRoot 'ide\obsidian-prism-ide.css') $wbDir -Force
  Copy-Item (Join-Path $packRoot 'ide\obsidian-prism-ide.js') $wbDir -Force
  $tag = '<!-- OBSIDIAN-PRISM-IDE --><link rel="stylesheet" href="obsidian-prism-ide.css"><script src="obsidian-prism-ide.js"></script><!-- /OBSIDIAN-PRISM-IDE -->'
  $prodRaw = if (Test-Path $prodJson) {
    if (-not (Test-Path "$prodJson.bak")) { Copy-Item $prodJson "$prodJson.bak" -Force }
    Get-Content $prodJson -Raw
  } else { $null }
  $sha = [System.Security.Cryptography.SHA256]::Create()

  foreach ($htmlName in @('workbench.html', 'workbench-jetski-agent.html')) {
    $wbHtml = Join-Path $wbDir $htmlName
    if (Test-Path $wbHtml) {
      if (-not (Test-Path "$wbHtml.bak")) { Copy-Item $wbHtml "$wbHtml.bak" -Force }
      $html = Get-Content $wbHtml -Raw
      if ($html -notmatch 'OBSIDIAN-PRISM-IDE') {
        $html = $html -replace '</html>', "$tag`n</html>"
        Set-Content -Path $wbHtml -Value $html -Encoding UTF8
      }
      if ($prodRaw) {
        $hash = [Convert]::ToBase64String($sha.ComputeHash([System.IO.File]::ReadAllBytes($wbHtml))).TrimEnd('=')
        $esc = [regex]::Escape("vs/code/electron-browser/workbench/$htmlName")
        $prodRaw = [regex]::Replace($prodRaw, "(`"$esc`"\s*:\s*`")[^`"]+(`")", "`${1}$hash`${2}")
      }
    }
  }
  if ($prodRaw) { Set-Content -Path $prodJson -Value $prodRaw -Encoding UTF8 -NoNewline }
}

Write-Host ""
Write-Host "HOAN TAT (IDE EDITION)! Hay khoi dong lai Antigravity 1 lan de ap dung toan bo." -ForegroundColor Green
Write-Host "De mo Mini Dashboard (CPU/RAM + Pomodoro + Lo-Fi), chay file Start-Dashboard.bat." -ForegroundColor Green

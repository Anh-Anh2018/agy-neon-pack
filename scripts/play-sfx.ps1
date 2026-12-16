param([string]$File)
if (Test-Path $File) {
  $p = New-Object System.Media.SoundPlayer $File
  $p.PlaySync()
}

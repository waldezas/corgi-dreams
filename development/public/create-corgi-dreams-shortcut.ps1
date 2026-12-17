param([string]$DestinationPath)
$ErrorActionPreference='Stop'
$root=(Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$target=Join-Path $root 'Play Corgi Dreams.bat'
$icon=Join-Path $root 'game\assets\corgi-dreams.ico'
if (-not (Test-Path -LiteralPath $target) -or -not (Test-Path -LiteralPath $icon)) {
  throw 'The Corgi Dreams launcher or icon is missing.'
}
if (-not $DestinationPath) {
  $DestinationPath=Join-Path ([Environment]::GetFolderPath('Desktop')) 'Corgi Dreams.lnk'
}
$DestinationPath=[IO.Path]::GetFullPath($DestinationPath)
if ([IO.Path]::GetExtension($DestinationPath) -ne '.lnk') {throw 'Choose a .lnk file.'}
$parent=(Resolve-Path -LiteralPath ([IO.Path]::GetDirectoryName($DestinationPath))).Path
if (-not $parent.StartsWith($root+[IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase) -and $parent -ne $root) {
  Write-Host "This will create a shortcut at $DestinationPath"
  if ((Read-Host 'Create this shortcut outside the game folder? Type Y to continue') -ne 'Y') {
    Write-Host 'Cancelled.'
    exit 0
  }
}
if (Test-Path -LiteralPath $DestinationPath) {
  if ((Read-Host 'The shortcut already exists. Replace it? Type Y to continue') -ne 'Y') {exit 0}
}
$shell=New-Object -ComObject WScript.Shell
$shortcut=$shell.CreateShortcut($DestinationPath)
$shortcut.TargetPath=$target
$shortcut.WorkingDirectory=$root
$shortcut.IconLocation="$icon,0"
$shortcut.Description='Play Corgi Dreams'
$shortcut.WindowStyle=7
$shortcut.Save()
Write-Host "Created $DestinationPath"

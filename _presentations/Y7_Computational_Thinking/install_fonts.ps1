# Installs the Y7 Computational Thinking deck fonts (Titan One, Lexend: Google fonts, OFL) for the current user, so
# PowerPoint and LibreOffice draw the decks as Google Slides will. No admin rights needed. Run once per machine:
#   powershell -File install_fonts.ps1
$fonts = @{
  'TitanOne-Regular.ttf' = @('ofl/titanone/TitanOne-Regular.ttf', 'Titan One (TrueType)')
  'Lexend-Variable.ttf'  = @('ofl/lexend/Lexend%5Bwght%5D.ttf', 'Lexend (TrueType)')
}
$dst = "$env:LOCALAPPDATA\Microsoft\Windows\Fonts"
$reg = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
New-Item -ItemType Directory -Force $dst | Out-Null
foreach ($name in $fonts.Keys) {
  $src, $label = $fonts[$name]
  Invoke-WebRequest "https://raw.githubusercontent.com/google/fonts/main/$src" -OutFile (Join-Path $dst $name) -UseBasicParsing
  New-ItemProperty -Path $reg -Name $label -Value (Join-Path $dst $name) -PropertyType String -Force | Out-Null
  Write-Output "installed $name"
}
Write-Output 'Done. Restart PowerPoint if it is open.'

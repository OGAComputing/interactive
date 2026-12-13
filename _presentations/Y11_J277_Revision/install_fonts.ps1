# Installs the Y11 J277 revision deck fonts (Archivo, Atkinson Hyperlegible, Source Code Pro: Google fonts, OFL) for the
# current user, so PowerPoint and LibreOffice draw the decks as Google Slides will. No admin rights needed. Run once per machine:
#   powershell -File install_fonts.ps1
$fonts = @{
  'Archivo-Variable.ttf'                = @('ofl/archivo/Archivo%5Bwdth,wght%5D.ttf', 'Archivo (TrueType)')
  'AtkinsonHyperlegible-Regular.ttf'    = @('ofl/atkinsonhyperlegible/AtkinsonHyperlegible-Regular.ttf', 'Atkinson Hyperlegible (TrueType)')
  'AtkinsonHyperlegible-Bold.ttf'       = @('ofl/atkinsonhyperlegible/AtkinsonHyperlegible-Bold.ttf', 'Atkinson Hyperlegible Bold (TrueType)')
  'SourceCodePro-Variable.ttf'          = @('ofl/sourcecodepro/SourceCodePro%5Bwght%5D.ttf', 'Source Code Pro (TrueType)')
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

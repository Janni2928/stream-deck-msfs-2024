# Installiert das Plugin ins Stream Deck (Stream Deck wird dafuer kurz neu gestartet).
# Aufruf:  .\install.ps1
$ErrorActionPreference = 'Stop'
$src = Join-Path $PSScriptRoot 'com.flightdeck.msfs.sdPlugin'
$dst = Join-Path $env:APPDATA 'Elgato\StreamDeck\Plugins\com.flightdeck.msfs.sdPlugin'
$exe = 'C:\Program Files\Elgato\StreamDeck\StreamDeck.exe'

if (-not (Test-Path (Join-Path $src 'bin\plugin.js'))) {
    Write-Host 'Plugin ist noch nicht gebaut - fuehre zuerst "npm run build" aus.' -ForegroundColor Red
    exit 1
}

Write-Host 'Stream Deck wird beendet ...'
Get-Process StreamDeck -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

if (Test-Path $dst) { Remove-Item $dst -Recurse -Force }
Copy-Item $src $dst -Recurse
Write-Host "Plugin kopiert nach: $dst"

if (Test-Path $exe) { Start-Process $exe }
Write-Host 'Fertig! Im Stream Deck findest du rechts die Kategorie "Stream Deck MSFS 2024".' -ForegroundColor Green

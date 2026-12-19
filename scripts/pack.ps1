# Erstellt eine installierbare Datei, z. B. "dist\Flight-Deck-MSFS-2024-v1.1.0.streamDeckPlugin".
# Doppelklick darauf installiert das Plugin im Stream Deck.
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$dist = Join-Path $root 'dist'
$stage = Join-Path $dist 'stage'
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Force $stage | Out-Null
Copy-Item (Join-Path $root 'com.flightdeck.msfs.sdPlugin') $stage -Recurse
Get-ChildItem $stage -Recurse -Include '*.log', '*.map' | Remove-Item -Force
$logs = Join-Path $stage 'com.flightdeck.msfs.sdPlugin\logs'
if (Test-Path $logs) { Remove-Item $logs -Recurse -Force }
$zip = Join-Path $dist 'plugin.zip'
# Versionsnummer aus dem Manifest (1.1.0.0 -> 1.1.0)
$manifest = Get-Content (Join-Path $root 'com.flightdeck.msfs.sdPlugin\manifest.json') -Raw | ConvertFrom-Json
$version = ($manifest.Version -split '\.')[0..2] -join '.'
$out = Join-Path $dist "Flight-Deck-MSFS-2024-v$version.streamDeckPlugin"
if (Test-Path $zip) { Remove-Item $zip }
if (Test-Path $out) { Remove-Item $out }
# tar.exe (in Windows enthalten) schreibt saubere ZIP-Pfade mit "/"
& (Join-Path $env:SystemRoot 'System32\tar.exe') -a -c -f $zip -C $stage 'com.flightdeck.msfs.sdPlugin'
if ($LASTEXITCODE -ne 0) { throw 'tar fehlgeschlagen' }
Move-Item $zip $out
Remove-Item $stage -Recurse -Force
Write-Host "Paket erstellt: $out" -ForegroundColor Green

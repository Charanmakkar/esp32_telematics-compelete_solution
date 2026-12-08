$ErrorActionPreference='Stop'
$projectDir=Split-Path -Parent $PSScriptRoot
$nodeExe=Join-Path $projectDir '.tools/node-v24.22.2-win-x64/node.exe'
Set-Location (Join-Path $PSScriptRoot 'dashboard-source/frontend')
& $nodeExe node_modules/vite/bin/vite.js preview --host 0.0.0.0 --port 5173 --strictPort
exit $LASTEXITCODE

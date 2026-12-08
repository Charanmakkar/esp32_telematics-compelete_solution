@echo off
setlocal DisableDelayedExpansion
set "NAVSPHERE_LAUNCHER=%~f0"
set "NAVSPHERE_NO_BROWSER="
if /i "%~1"=="/no-browser" set "NAVSPHERE_NO_BROWSER=1"
title NavSphere dashboard
powershell.exe -NoProfile -Command "$body = [IO.File]::ReadAllText($env:NAVSPHERE_LAUNCHER) -split '(?m)^::POWERSHELL\r?\n', 2; & ([ScriptBlock]::Create($body[1]))"
if errorlevel 1 (
    if not defined NAVSPHERE_NO_BROWSER pause
    exit /b 1
)
exit /b 0
::POWERSHELL
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$root = Split-Path -Parent $env:NAVSPHERE_LAUNCHER
$runtime = Join-Path $root '.runtime'
$frontend = Join-Path $root 'frontend'
$backend = Join-Path $root 'backend'
$guiUrl = 'http://127.0.0.1:5173'
$apiUrl = 'http://127.0.0.1:8000'

function Get-Reply([string]$url) {
    try { return (Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 3).Content }
    catch { return $null }
}

function Test-Api {
    $schema = Get-Reply "$apiUrl/openapi.json"
    if (-not $schema) { return $false }
    try {
        $doc = $schema | ConvertFrom-Json
        return ($doc.info.title -eq 'NavSphere API' -and $null -ne $doc.paths.'/api/v1/can/bms-analytics')
    } catch { return $false }
}

function Test-Frontend {
    $index = Get-Reply "$guiUrl/"
    return ($index -and $index.Contains($entryAsset) -and $index -match '<title>NavSphere')
}

function Test-PortOccupied([int]$port) {
    $listeners = [Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
    return ($listeners.Port -contains $port)
}

function Start-IfNeeded([string]$name, [int]$port, [scriptblock]$ready, [scriptblock]$start) {
    if (& $ready) { Write-Host "Using existing $name on port $port."; return }
    if (Test-PortOccupied $port) {
        throw "Port $port is occupied, but the expected $name did not respond. Check the existing listener and run this launcher again."
    }
    $statePath = Join-Path $runtime "launcher-$name.json"
    $proc = $null
    if (Test-Path -LiteralPath $statePath) {
        try {
            $saved = Get-Content -LiteralPath $statePath -Raw | ConvertFrom-Json
            $candidate = Get-Process -Id $saved.pid -ErrorAction SilentlyContinue
            if ($candidate -and $candidate.StartTime.ToUniversalTime().Ticks.ToString() -eq $saved.started) { $proc = $candidate }
        } catch { }
    }
    $logOut = Join-Path $runtime "launcher-$name.out.log"
    $logErr = Join-Path $runtime "launcher-$name.err.log"
    if (-not $proc) {
        Write-Host "Starting $name..."
        $proc = & $start
        if (-not $proc -or $proc.HasExited) { throw "$name exited during startup. See $logErr" }
        @{ pid = $proc.Id; started = $proc.StartTime.ToUniversalTime().Ticks.ToString() } |
            ConvertTo-Json | Set-Content -LiteralPath $statePath
    }
    $timer = [Diagnostics.Stopwatch]::StartNew()
    do {
        if (& $ready) { Write-Host "$name is ready on port $port."; return }
        if ($proc.HasExited) { throw "$name exited during startup. See $logErr and $logOut" }
        Start-Sleep -Milliseconds 450
    } while ($timer.Elapsed.TotalSeconds -lt 60)
    throw "Timed out waiting for $name on port $port. See $logErr and $logOut"
}

function Start-Wrapper([string]$file) {
    $scriptPath = Join-Path $root "scripts\$file"
    if (-not (Test-Path -LiteralPath $scriptPath -PathType Leaf)) { throw "Missing startup script $scriptPath" }
    Start-Process powershell.exe -ArgumentList @('-NoProfile','-ExecutionPolicy','Bypass','-File',('"' + $scriptPath + '"')) -WorkingDirectory $root -WindowStyle Hidden -RedirectStandardOutput $logOut -RedirectStandardError $logErr -PassThru
}

function Start-ConfiguredBroker {
    # Use the backend's own dotenv and environment precedence. Only broker location leaves Python.
    Push-Location -LiteralPath $backend
    try {
        try {
            $brokerConfig = & $python -c 'import json; from app.core.config import Settings; s=Settings(); print(json.dumps([s.mqtt_enabled, s.mqtt_host, s.mqtt_port]))' 2>$null
        } catch { throw 'Cannot load backend settings. Check backend\.env and the backend Python environment.' }
        if ($LASTEXITCODE -ne 0) { throw 'Cannot load backend settings. Check backend\.env and the backend Python environment.' }
    } finally { Pop-Location }
    $config = $brokerConfig | ConvertFrom-Json
    if (-not $config[0]) { Write-Host 'MQTT is disabled in backend settings.'; return }
    $address = [string]$config[1]
    $port = [int]$config[2]
    $localAddresses = @([Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() |
        ForEach-Object { $_.GetIPProperties().UnicastAddresses } | ForEach-Object { $_.Address.ToString() })
    $isLocal = $address -in @('localhost', $env:COMPUTERNAME) -or $address -in $localAddresses
    if (-not $isLocal) { Write-Host "Using the configured external broker at ${address}:$port."; return }
    if (Test-PortOccupied $port) {
        Write-Host "Using the configured MQTT listener on port $port."
        return
    }
    $conf = Join-Path $runtime 'mqtt\mosquitto.conf'
    if (-not (Test-Path -LiteralPath $conf -PathType Leaf)) { throw "Missing local broker configuration $conf. Complete the project's Windows setup first." }
    if (-not (Select-String -LiteralPath $conf -Pattern "^\s*listener\s+$port(?:\s|$)" -Quiet)) {
        throw "The project's Mosquitto configuration does not listen on the configured MQTT port ($port)."
    }
    Start-IfNeeded 'mqtt' $port { Test-PortOccupied $port } { Start-Wrapper 'start_mqtt.ps1' }
}

$lock = New-Object Threading.Mutex($false, 'Local\NavSphereDashboardLauncher')
$owned = $false
$result = 0
try {
    try { $owned = $lock.WaitOne(120000) } catch [Threading.AbandonedMutexException] { $owned = $true }
    if (-not $owned) { throw 'Another dashboard launch is still running.' }
    Set-Location -LiteralPath $root
    [IO.Directory]::CreateDirectory($runtime) | Out-Null
    $indexPath = Join-Path $frontend 'dist\index.html'
    if (-not (Test-Path -LiteralPath $indexPath -PathType Leaf)) { throw 'Missing frontend\dist\index.html. Restore the built dashboard release and run the launcher again.' }
    $html = [IO.File]::ReadAllText($indexPath)
    $entryAsset = [regex]::Match($html, '<script[^>]+src="(/assets/[\w.-]+\.js)"').Groups[1].Value
    if (-not $entryAsset -or -not (Test-Path -LiteralPath (Join-Path "$frontend\dist" $entryAsset.TrimStart('/')) -PathType Leaf)) { throw 'The dashboard bundle is incomplete. Restore frontend\dist from the built release.' }

    # Identify occupied ports before starting anything else.
    if ((Test-PortOccupied 5173) -and -not (Test-Frontend)) { throw 'Port 5173 is serving a different dashboard build or application. Check the existing listener.' }
    $apiRunning = Test-Api
    if ((Test-PortOccupied 8000) -and -not $apiRunning) { throw 'Port 8000 is serving another application or an older NavSphere API. Check the existing listener.' }
    $healthBody = if ($apiRunning) { Get-Reply "$apiUrl/api/v1/health" }
    $health = if ($healthBody) { $healthBody | ConvertFrom-Json }
    if (-not $apiRunning -or -not $health.mqtt_connected) {
        $python = Join-Path $backend '.venv\Scripts\python.exe'
        if (-not (Test-Path -LiteralPath $python -PathType Leaf) -or -not (Test-Path -LiteralPath (Join-Path $backend '.env') -PathType Leaf)) {
            throw 'Backend setup is incomplete. Check backend\.env and backend\.venv, or follow scripts\setup_windows.ps1 for initial setup.'
        }
        Start-ConfiguredBroker
    }
    Start-IfNeeded 'backend' 8000 { Test-Api } { Start-Wrapper 'start_backend.ps1' }
    Start-IfNeeded 'frontend' 5173 { Test-Frontend } {
        $vite = Join-Path $frontend 'node_modules\vite\bin\vite.js'
        if (-not (Test-Path -LiteralPath $vite -PathType Leaf)) { throw 'Missing frontend dependencies. Run npm ci --ignore-scripts in frontend or restore the installed dashboard dependencies.' }
        . (Join-Path $root 'scripts\common.ps1')
        $node = (Get-Command node.exe -ErrorAction SilentlyContinue).Source
        if (-not $node) { throw 'Node.js is missing. Restore the project Node runtime or install a project-compatible Node.js version.' }
        $env:BACKEND_URL = $apiUrl
        Start-Process $node -ArgumentList @(('"' + $vite + '"'),'preview','--host','0.0.0.0','--port','5173','--strictPort') -WorkingDirectory $frontend -WindowStyle Hidden -RedirectStandardOutput $logOut -RedirectStandardError $logErr -PassThru
    }
    $status = (Get-Reply "$guiUrl/api/v1/health") | ConvertFrom-Json
    if ($status.status -ne 'ok' -or -not $status.database_engine) { throw 'The dashboard could not reach the API through its proxy. Check the frontend and backend logs.' }
    if (-not $status.database_connected) { throw 'The API cannot reach its database. Check the configured database service and backend log.' }
    if (-not $status.mqtt_connected) { Write-Warning 'MQTT is disconnected. Saved recordings and demo analytics are available.' }
    Write-Host "NavSphere is ready at $guiUrl/"
    if (-not $env:NAVSPHERE_NO_BROWSER) { Start-Process "$guiUrl/" }
} catch {
    Write-Host "NavSphere startup failed. $($_.Exception.Message)" -ForegroundColor Red
    $result = 1
} finally {
    if ($owned) { $lock.ReleaseMutex() }
    $lock.Dispose()
}
exit $result

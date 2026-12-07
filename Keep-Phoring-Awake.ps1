$ErrorActionPreference = 'Stop'

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

public static class PhoringPowerRequest
{
    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern uint SetThreadExecutionState(uint executionState);

    public static uint RequestAwake()
    {
        return SetThreadExecutionState(0x80000000u | 0x00000001u | 0x00000002u);
    }

    public static uint ClearAwake()
    {
        return SetThreadExecutionState(0x80000000u);
    }
}
'@

$awakeRequestSet = $false

try {
    $result = [PhoringPowerRequest]::RequestAwake()
    if ($result -eq 0) {
        throw 'Windows could not set the keep-awake request.'
    }
    $awakeRequestSet = $true

    $npm = Get-Command 'npm.cmd' -ErrorAction SilentlyContinue
    if (-not $npm) {
        throw 'npm was not found. Install Node.js, then run this launcher again.'
    }

    if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'node_modules\.bin\vite.cmd'))) {
        Write-Host 'Installing project dependencies. This may take a few minutes...'
        & $npm.Source install
        if ($LASTEXITCODE -ne 0) {
            throw 'Dependency installation failed.'
        }
    }

    Write-Host 'Starting Phoring Cafe. Keep this window open while using the site.'
    Write-Host 'The browser should open at http://127.0.0.1:5173/'
    & $npm.Source run dev -- --open
    $serverExitCode = $LASTEXITCODE
    Write-Host 'The Phoring Cafe server has stopped.'
    exit $serverExitCode
}
catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
finally {
    if ($awakeRequestSet) {
        [void][PhoringPowerRequest]::ClearAwake()
    }
}

param([string]$Codex, [string]$Id, [string]$Node, [string]$Entry)
$ErrorActionPreference = 'Stop'
$launch = New-Object Diagnostics.ProcessStartInfo
$launch.UseShellExecute = $false
$launch.CreateNoWindow = $true
$launch.RedirectStandardInput = $true
$launch.RedirectStandardOutput = $true
$launch.StandardOutputEncoding = [Text.UTF8Encoding]::new($false)
if ([IO.Path]::GetExtension($Codex) -in @('.cmd', '.bat')) {
    $launch.FileName = $env:ComSpec
    $launch.EnvironmentVariables['FURU_CODEX_COMMAND'] = $Codex
    $launch.Arguments = '/d /v:off /s /c ""%FURU_CODEX_COMMAND%" app-server"'
} else {
    $launch.FileName = $Codex
    $launch.Arguments = 'app-server'
}
$child = [Diagnostics.Process]::Start($launch)
$writer = [IO.StreamWriter]::new($child.StandardInput.BaseStream, [Text.UTF8Encoding]::new($false))
$writer.AutoFlush = $true

function Send-CodexRequest([int]$Number, [string]$Method, [hashtable]$Parameters, [switch]$ReturnResult) {
    $writer.WriteLine((@{ id=$Number; method=$Method; params=$Parameters } | ConvertTo-Json -Compress -Depth 8))
    do {
        $read = $child.StandardOutput.ReadLineAsync()
        if (!$read.Wait(60000)) { throw ('Codex did not answer ' + $Method + '.') }
        $line = $read.Result
        if ($null -eq $line) { throw 'Codex stopped before saving the registration.' }
        $reply = $line | ConvertFrom-Json
    } until ($null -ne $reply.id -and $reply.id -eq $Number)
    if ($reply.error) { throw ('Codex registration failed: ' + $reply.error.message) }
    if ($ReturnResult) { return $reply.result }
}

try {
    Send-CodexRequest 1 'initialize' @{ clientInfo=@{ name='furu-app-launcher'; version='1' } }
    $writer.WriteLine('{"method":"initialized"}')
    $state = Send-CodexRequest 2 'config/read' @{ includeLayers=$true } -ReturnResult
    $userLayer = $state.layers | Where-Object { $_.name.type -eq 'user' } | Select-Object -First 1
    $current = $state.config.mcp_servers.$Id
    $prefix = 'mcp_servers.' + $Id
    $edits = @(
        @{ keyPath=($prefix + '.command'); value=$Node; mergeStrategy='replace' }
        @{ keyPath=($prefix + '.args'); value=@($Entry); mergeStrategy='replace' }
    )
    # Give Windows time to start the verified runtime on a busy machine.
    # Both the current and legacy timeout settings belong to the user when set.
    if ($null -eq $current.startup_timeout_sec -and $null -eq $current.startup_timeout_ms) {
        $edits += @{ keyPath=($prefix + '.startup_timeout_sec'); value=120; mergeStrategy='replace' }
    }
    $change = @{ edits=$edits }
    if ($userLayer.version) { $change.expectedVersion = $userLayer.version }
    Send-CodexRequest 3 'config/batchWrite' $change
    Write-Host ('Registered ' + $Id + ' with Codex.')
} finally {
    $writer.Close()
    if (!$child.WaitForExit(5000)) { $child.Kill(); $child.WaitForExit() }
    $child.Dispose()
}

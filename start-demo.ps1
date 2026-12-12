$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
if ($nodeCommand) {
    & $nodeCommand.Source (Join-Path $PSScriptRoot 'demo-server.cjs')
} else {
    $runtime = Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | Select-Object -First 1
    $nodePath = if ($runtime) { Join-Path $runtime.InstallLocation 'dependencies/node/bin/node.exe' }
    if (!$nodePath -or !(Test-Path -LiteralPath $nodePath)) {
        throw 'Node.js is required to start the ClearCue demo.'
    }
    & $nodePath (Join-Path $PSScriptRoot 'demo-server.cjs')
}

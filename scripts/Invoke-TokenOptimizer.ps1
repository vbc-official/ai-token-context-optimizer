<#
.SYNOPSIS
    AI Token & Context Optimizer CLI wrapper for Windows PowerShell.
.DESCRIPTION
    Tiết kiệm 45-65% token AI bằng mã hóa TOON, tinh gọn prompt và đóng gói ngữ cảnh .aiignore.
    Dispatches estimate, audit, to-toon, from-toon, roundtrip, pack, and aiignore commands.
.EXAMPLE
    .\scripts\Invoke-TokenOptimizer.ps1 -Command roundtrip -InputPath .\templates\sample-verbose-records.json
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [ValidateSet("estimate", "audit", "to-toon", "from-toon", "roundtrip", "pack", "aiignore")]
    [string]$Command,

    [Parameter(Position = 1)]
    [string]$InputPath,

    [string]$Dir = ".",
    [int]$MaxTokens = 8000,
    [string]$Target = ".aiignore",
    [switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$PythonCmd = Get-Command python -ErrorAction SilentlyContinue
if (-not $PythonCmd) {
    $PythonCmd = Get-Command py -ErrorAction SilentlyContinue
}

switch ($Command) {
    { $_ -in @("estimate", "audit", "to-toon", "from-toon", "roundtrip") } {
        if (-not $InputPath) {
            throw "InputPath is required for command '$Command'."
        }
        if (-not $PythonCmd) {
            throw "Python 3.12+ is required on PATH."
        }
        & $PythonCmd.Source (Join-Path $ScriptDir "token_optimizer.py") $Command $InputPath
        exit $LASTEXITCODE
    }
    "pack" {
        & node (Join-Path $ScriptDir "context_packer.ts") --dir $Dir --max-tokens $MaxTokens
        exit $LASTEXITCODE
    }
    "aiignore" {
        $ArgsList = @((Join-Path $ScriptDir "aiignore_generator.js"), "--dir", $Dir, "--target", $Target)
        if ($DryRun) {
            $ArgsList += "--dry-run"
        }
        & node @ArgsList
        exit $LASTEXITCODE
    }
}

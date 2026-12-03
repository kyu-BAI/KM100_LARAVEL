
param(
    [Parameter(Mandatory = $true)]
    [string]$PromptFile
)

$ErrorActionPreference = "Stop"

Write-Host "==================================" -ForegroundColor Cyan
Write-Host " KM100 OPENCODE AUTOMATION" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan

# Determine project root.
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

# Resolve prompt path.
if (-not [System.IO.Path]::IsPathRooted($PromptFile)) {
    $PromptFile = Join-Path $ProjectRoot $PromptFile
}

# Check prompt file.
if (-not (Test-Path -LiteralPath $PromptFile -PathType Leaf)) {
    throw "Prompt file not found: $PromptFile"
}

# Read prompt.
$Prompt = [System.IO.File]::ReadAllText(
    (Resolve-Path -LiteralPath $PromptFile).Path
)

if ([string]::IsNullOrWhiteSpace($Prompt)) {
    throw "Prompt file is empty: $PromptFile"
}

Write-Host "[1/3] Prompt loaded successfully." -ForegroundColor Green
Write-Host "[2/3] Starting OpenCode..." -ForegroundColor Yellow

Push-Location $ProjectRoot

try {
    $Prompt | & opencode run --auto --format json

    $ExitCode = $LASTEXITCODE

    if ($ExitCode -ne 0) {
        throw "OpenCode failed with exit code $ExitCode"
    }

    Write-Host "[3/3] OpenCode completed successfully." -ForegroundColor Green
}
finally {
    Pop-Location
}

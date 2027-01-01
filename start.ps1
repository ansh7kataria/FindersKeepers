$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$secretPath=Join-Path $PSScriptRoot '.local\groq-key.dpapi'
if (Test-Path -LiteralPath $secretPath) {
    try {
        $encrypted=Get-Content -LiteralPath $secretPath -Raw
        $secure=ConvertTo-SecureString $encrypted.Trim()
        $env:GROQ_API_KEY=[System.Net.NetworkCredential]::new('', $secure).Password
        Write-Host 'Groq credential loaded locally. No API calls will happen without your explicit consent.'
    } catch { Write-Host 'Cannot decrypt saved key. Offline matching is still available.' }
}
node build.mjs
if($LASTEXITCODE -ne 0){throw 'Build failed'}
node preview.mjs

$ErrorActionPreference = 'Stop'
$dir = Join-Path $PSScriptRoot '.local'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$secret = Read-Host 'Paste your Groq API key (hidden)' -AsSecureString
if ($secret.Length -lt 12) { throw 'The key is empty or too short; nothing was saved.' }
$path = Join-Path $dir 'groq-key.dpapi'
ConvertFrom-SecureString -SecureString $secret | Set-Content -LiteralPath $path -Encoding ascii
Write-Host 'Groq key saved using Windows user-bound encryption. It will never be committed.'

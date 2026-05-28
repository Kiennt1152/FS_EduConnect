# Reseed MySQL trong Docker (giữ UTF-8, không dùng pipe PowerShell)
param(
    [string]$SqlFile = "fix_encoding.sql",
    [string]$Container = "educonnect-mysql",
    [string]$Password = "educonnect123"
)

$root = Split-Path -Parent $PSScriptRoot
$path = Join-Path $PSScriptRoot $SqlFile
if (-not (Test-Path $path)) { throw "Không tìm thấy: $path" }

docker cp $path "${Container}:/tmp/reseed.sql"
docker exec $Container mysql -uroot -p$Password --default-character-set=utf8mb4 educonnect -e "source /tmp/reseed.sql"
Write-Host "Done: $SqlFile"

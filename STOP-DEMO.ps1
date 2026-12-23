# Stop only the current Windows user's local Luma launcher on the demo port.
$ErrorActionPreference = 'Stop'
$listener = Get-NetTCPConnection -LocalPort 8010 -State Listen -LocalAddress '127.0.0.1' -ErrorAction SilentlyContinue
if (-not $listener) { Write-Host 'No local demo is listening.'; exit 0 }
$server = Get-CimInstance Win32_Process -Filter "ProcessId=$($listener.OwningProcess)"
$owner = Invoke-CimMethod -InputObject $server -MethodName GetOwnerSid
if ($owner.Sid -ne [Security.Principal.WindowsIdentity]::GetCurrent().User.Value -or
    $server.Name -ne 'python.exe' -or
    $server.CommandLine -notmatch '(launch_demo\.py|uvicorn backend\.app\.main:app --host 127\.0\.0\.1 --port 8010 --no-proxy-headers --no-access-log)') {
    throw 'Port 8010 belongs to an unrecognized process. It has been left running.'
}
$state = Invoke-RestMethod -Uri 'http://127.0.0.1:8010/api/school-status' -TimeoutSec 4
if ($state.lab -isnot [bool] -or $state.local -isnot [bool]) { throw 'Could not confirm Luma.' }
Stop-Process -Id $server.ProcessId
Write-Host 'Luma stopped.'


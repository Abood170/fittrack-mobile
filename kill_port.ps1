$connections = netstat -ano | Select-String ':8081'
foreach ($line in $connections) {
    $parts = $line.ToString().Trim() -split '\s+'
    $pid = $parts[-1]
    if ($pid -match '^\d+$') {
        Write-Host "Killing PID $pid"
        Stop-Process -Id ([int]$pid) -Force -ErrorAction SilentlyContinue
    }
}
Write-Host "Done"

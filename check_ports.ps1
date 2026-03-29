$ports = @(8081, 8082, 8083, 19000)
foreach ($port in $ports) {
    $result = netstat -ano | Select-String ":$port "
    if ($result) {
        Write-Host "Port $port is in use:"
        $result | ForEach-Object { Write-Host "  $_" }
    } else {
        Write-Host "Port $port is FREE"
    }
}

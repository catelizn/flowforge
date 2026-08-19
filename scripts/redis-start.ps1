$redisDir = "C:\Games\FSD\catelizn\tools\redis\Redis-8.10.1-Windows-x64-msys2"
Start-Process -FilePath "$redisDir\redis-server.exe" -WorkingDirectory $redisDir -WindowStyle Hidden

$pgBin = "C:\Program Files (x86)\pgsql\bin"
$data = "C:\Games\FSD\catelizn\pgdata-flowforge"
Start-Process -FilePath "$pgBin\pg_ctl.exe" -ArgumentList @('-D', $data, '-l', "$data\postgres.log", 'start') -WindowStyle Hidden

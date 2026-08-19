$pgBin = "C:\Program Files (x86)\pgsql\bin"
$data = "C:\Games\FSD\catelizn\pgdata-flowforge"
& "$pgBin\pg_ctl.exe" -D $data -l "$data\postgres.log" start

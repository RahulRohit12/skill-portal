$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $RootDir "backend"
$FrontendDir = Join-Path $RootDir "frontend"
$OfflineEnvFile = Join-Path $RootDir ".env.offline"

Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  SKILLEX LEARNING - OFFLINE LOCAL DEMO LAUNCHER" -ForegroundColor Cyan
Write-Host "  Backend: http://localhost:8080 (MySQL Workbench)" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Cyan

# 1. Load .env.offline if present, otherwise initialize from defaults / prompt
$dbHost = "localhost"
$dbPort = "3306"
$dbName = "skill_portal"
$dbUser = "root"
$dbPass = "Rahul23"

if (Test-Path $OfflineEnvFile) {
    Get-Content $OfflineEnvFile | ForEach-Object {
        if ($_ -match '^\s*([^#=]+?)\s*=\s*(.*)\s*$') {
            $k = $matches[1].Trim()
            $v = $matches[2].Trim()
            switch ($k) {
                "LOCAL_DB_HOST" { $dbHost = $v }
                "LOCAL_DB_PORT" { $dbPort = $v }
                "LOCAL_DB_NAME" { $dbName = $v }
                "LOCAL_DB_USER" { $dbUser = $v }
                "LOCAL_DB_PASSWORD" { $dbPass = $v }
            }
        }
    }
}

# 2. Ensure MySQL port 3306 is reachable
$mysqlOpen = Test-NetConnection -ComputerName $dbHost -Port ([int]$dbPort) -InformationLevel Quiet -WarningAction SilentlyContinue
if (-not $mysqlOpen) {
    Write-Host "MySQL is not listening on ${dbHost}:${dbPort}. Checking Windows service MYSQL80..." -ForegroundColor Yellow
    $svc = Get-Service -Name "MYSQL80" -ErrorAction SilentlyContinue
    if ($svc -and $svc.Status -ne "Running") {
        Start-Service -Name "MYSQL80"
        Start-Sleep -Seconds 3
    }
}

# 3. Verify local MySQL credentials if mysql.exe is installed
$mysqlExe = Get-Command mysql -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source
if (-not $mysqlExe) {
    $candidate = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
    if (Test-Path $candidate) { $mysqlExe = $candidate }
}

function Test-MySqlLogin($exe, $h, $p, $u, $pw) {
    $prev = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    $env:MYSQL_PWD = $pw
    try {
        & $exe -h $h -P $p -u $u -e "SELECT 1;" 1>$null 2>$null
        return ($LASTEXITCODE -eq 0)
    } finally {
        $env:MYSQL_PWD = $null
        $ErrorActionPreference = $prev
    }
}

if ($mysqlExe) {
    $ok = Test-MySqlLogin $mysqlExe $dbHost $dbPort $dbUser $dbPass
    if (-not $ok -and -not (Test-Path $OfflineEnvFile)) {
        if (Test-MySqlLogin $mysqlExe $dbHost $dbPort "skillportal" "Rahul23") {
            $dbUser = "skillportal"
            $dbPass = "Rahul23"
            $ok = $true
            @(
                "LOCAL_DB_HOST=$dbHost"
                "LOCAL_DB_PORT=$dbPort"
                "LOCAL_DB_NAME=$dbName"
                "LOCAL_DB_USER=$dbUser"
                "LOCAL_DB_PASSWORD=$dbPass"
            ) | Set-Content -Path $OfflineEnvFile -Encoding UTF8
            Write-Host "Connected using MySQL Workbench 'skillportal' account and saved .env.offline." -ForegroundColor Green
        }
    }
    if (-not $ok) {
        Write-Host ""
        Write-Host "Local MySQL login failed for user '$dbUser' on ${dbHost}:${dbPort}." -ForegroundColor Yellow
        $enteredUser = Read-Host "Enter MySQL Workbench username [default: $dbUser]"
        if ($enteredUser) { $dbUser = $enteredUser }
        $securePass = Read-Host "Enter MySQL Workbench password for '$dbUser'" -AsSecureString
        $dbPass = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
            [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePass)
        )
        if (-not (Test-MySqlLogin $mysqlExe $dbHost $dbPort $dbUser $dbPass)) {
            Write-Host "ERROR: Still unable to connect to local MySQL. If you forgot your password, run Case 1 SQL in MySQL Workbench or Case 2 reset." -ForegroundColor Red
            exit 1
        }
        @(
            "LOCAL_DB_HOST=$dbHost"
            "LOCAL_DB_PORT=$dbPort"
            "LOCAL_DB_NAME=$dbName"
            "LOCAL_DB_USER=$dbUser"
            "LOCAL_DB_PASSWORD=$dbPass"
        ) | Set-Content -Path $OfflineEnvFile -Encoding UTF8
        Write-Host "Saved verified offline DB config to .env.offline (gitignored)." -ForegroundColor Green
    }
}

# 4. Locate Maven (mvn.cmd)
$mvnCmd = Get-Command mvn -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source
if (-not $mvnCmd) {
    $found = Get-ChildItem -Path (Join-Path $env:USERPROFILE "Downloads") -Filter "mvn.cmd" -Recurse -Depth 4 -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($found) { $mvnCmd = $found.FullName }
}
if (-not $mvnCmd) {
    Write-Host "ERROR: Maven (mvn.cmd) not found in PATH or Downloads folder." -ForegroundColor Red
    exit 1
}

$safeHost = $dbHost.Replace("'", "''")
$safePort = $dbPort.Replace("'", "''")
$safeName = $dbName.Replace("'", "''")
$safeUser = $dbUser.Replace("'", "''")
$safePass = $dbPass.Replace("'", "''")

Write-Host "Starting Backend (Spring Boot profile: offline -> MySQL Workbench $dbHost`:$dbPort/$dbName)..." -ForegroundColor Green
$backendCmd = @"
`$env:LOCAL_DB_HOST='$safeHost'
`$env:LOCAL_DB_PORT='$safePort'
`$env:LOCAL_DB_NAME='$safeName'
`$env:LOCAL_DB_USER='$safeUser'
`$env:LOCAL_DB_PASSWORD='$safePass'
Set-Location '$BackendDir'
& '$mvnCmd' spring-boot:run '-Dspring-boot.run.profiles=offline'
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $backendCmd

Write-Host "Starting Frontend (Vite on http://localhost:3000)..." -ForegroundColor Green
$frontendCmd = @"
Set-Location '$FrontendDir'
npm.cmd run dev
"@
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCmd

# 5. Wait briefly and open browser once frontend/backend start
Write-Host "Waiting for local backend health on http://localhost:8080/api/v1/health ..." -ForegroundColor Cyan
for ($i = 0; $i -lt 45; $i++) {
    try {
        $resp = Invoke-WebRequest -Uri "http://localhost:8080/api/v1/health" -TimeoutSec 2 -UseBasicParsing
        if ($resp.StatusCode -eq 200) {
            Write-Host "Backend is UP! Opening http://localhost:3000 ..." -ForegroundColor Green
            Start-Process "http://localhost:3000"
            exit 0
        }
    } catch {}
    Start-Sleep -Seconds 2
}

Write-Host "Opening http://localhost:3000 (backend may still be finishing startup)..." -ForegroundColor Yellow
Start-Process "http://localhost:3000"

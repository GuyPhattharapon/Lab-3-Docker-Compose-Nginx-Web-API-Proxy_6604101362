@echo off
echo [DEPLOY] Starting deployment...

echo [DEPLOY] Stopping existing containers...
docker-compose down

echo [DEPLOY] Building application...
call build.bat
if %errorlevel% neq 0 exit /b %errorlevel%

echo [DEPLOY] Starting containers...
docker-compose up -d

echo [DEPLOY] Checking status...
timeout /t 5
docker-compose ps

echo [DEPLOY] Deployment Complete!
echo Access the application at http://localhost

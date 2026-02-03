@echo off
echo [WARNING] You are about to deploy to PRODUCTION environment.
echo [WARNING] This will use docker-compose.prod.yml configuration.
pause

echo [DEPLOY-PROD] Stopping existing containers...
docker-compose -f docker-compose.yml -f docker-compose.prod.yml down

echo [DEPLOY-PROD] Building application...
call build.bat
if %errorlevel% neq 0 exit /b %errorlevel%

echo [DEPLOY-PROD] Starting containers in PRODUCTION mode...
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

echo [DEPLOY-PROD] Deployment Complete!
docker-compose ps

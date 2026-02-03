@echo off
echo [STATUS] Checking System Status...

echo.
echo [CONTAINERS]
docker-compose ps

echo.
echo [NGINX CONFIG TEST]
docker-compose exec nginx nginx -t

echo.
echo [BACKEND HEALTH]
curl -I http://localhost/api/tasks

echo.
echo [LOGS - LAST 20 LINES]
docker-compose logs --tail=20

echo.
echo [STATUS] Check Complete.

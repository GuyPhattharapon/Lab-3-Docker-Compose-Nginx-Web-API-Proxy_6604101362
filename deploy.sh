#!/bin/bash
set -e

echo "[DEPLOY] Starting deployment..."

echo "[DEPLOY] Stopping existing containers..."
docker-compose down

echo "[DEPLOY] Building application..."
./build.sh

echo "[DEPLOY] Starting containers..."
docker-compose up -d

echo "[DEPLOY] Checking status..."
sleep 5
docker-compose ps

echo "[DEPLOY] Deployment Complete!"
echo "Access the application at http://localhost"

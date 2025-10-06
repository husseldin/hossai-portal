#!/bin/bash
echo "Starting HossAI Portal services..."
docker compose -f /Volumes/ExtHD2TB/hossai-portal/docker/docker-compose.yml --env-file /Volumes/ExtHD2TB/hossai-portal/docker/.env up -d --build
echo "HossAI Portal services started."
echo "Frontend: http://localhost:3000"
echo "Backend API: http://localhost:8000"
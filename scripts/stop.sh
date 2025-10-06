#!/bin/bash
echo "Stopping HossAI Portal services..."
docker compose -f /Volumes/ExtHD2TB/hossai-portal/docker/docker-compose.yml --env-file /Volumes/ExtHD2TB/hossai-portal/docker/.env down
echo "HossAI Portal services stopped."
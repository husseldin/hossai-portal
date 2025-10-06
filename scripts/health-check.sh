#!/bin/bash
echo "🔍 HossAI Portal Health Check"
echo "======================================"

# Check Docker Compose services status
echo "📦 Docker Compose Status:"
docker compose -f /Volumes/ExtHD2TB/hossai-portal/docker/docker-compose.yml --env-file /Volumes/ExtHD2TB/hossai-portal/docker/.env ps

echo "🏥 Service Health Checks:"
# Check Backend API
if curl -s http://localhost:8000/health > /dev/null 2>&1; then
  echo "  Backend API: ✅ Healthy"
else
  echo "  Backend API: ❌ Unhealthy"
fi

# Check Frontend
if curl -s http://localhost:3000 > /dev/null 2>&1; then
  echo "  Frontend: ✅ Accessible"
else
  echo "  Frontend: ❌ Not accessible"
fi

# Check PostgreSQL
if docker exec hossai-portal-postgres pg_isready -U user -d oneportal > /dev/null 2>&1; then
  echo "  PostgreSQL: ✅ Healthy"
else
  echo "  PostgreSQL: ❌ Unhealthy"
fi

# Check Redis
if docker exec hossai-portal-redis redis-cli ping > /dev/null 2>&1; then
  echo "  Redis: ✅ Healthy"
else
  echo "  Redis: ❌ Unhealthy"
fi

echo ""
echo "✅ Health check complete!"
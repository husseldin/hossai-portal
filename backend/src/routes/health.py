"""
Health monitoring API routes
"""

from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException

from src.adapters.docker import DockerAdapter
from src.adapters.health import HealthAdapter
from src.adapters.vector import VectorAdapter
from src.adapters.db import DatabaseAdapter

router = APIRouter()

# Initialize adapters
health_adapter = HealthAdapter()
docker_adapter = DockerAdapter()
vector_adapter = VectorAdapter()
db_adapter = DatabaseAdapter()


@router.get("/summary")
async def get_health_summary() -> Dict[str, Any]:
    """Get comprehensive health summary of all systems."""
    try:
        # Collect metrics from all adapters
        host_metrics = await health_adapter.get_host_metrics()
        docker_status = await docker_adapter.get_container_status()
        vector_available = await vector_adapter.is_available()
        db_available = await db_adapter.is_available()
        
        # Get vector collections if available
        vector_collections = []
        if vector_available:
            vector_collections = await vector_adapter.get_collections()
        
        # Get database health if available
        db_health = {"available": db_available}
        if db_available:
            db_health = await db_adapter.get_health_status()
        
        # Check for any degraded services
        errors = []
        degraded = False
        
        if not vector_available:
            errors.append("vector_database")
            degraded = True
        
        if not db_available:
            errors.append("database")
            degraded = True
        
        return {
            "host": host_metrics,
            "docker": docker_status,
            "vector": {
                "available": vector_available,
                "collections": len(vector_collections),
            },
            "db": db_health,
            "models": {"loaded": 0},  # Placeholder for future model management
            "degraded": degraded,
            "errors": errors,
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get health summary: {str(e)}")


@router.get("/host")
async def get_host_metrics() -> Dict[str, Any]:
    """Get host system metrics."""
    try:
        return await health_adapter.get_host_metrics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get host metrics: {str(e)}")

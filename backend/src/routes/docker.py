"""
Docker management API routes
"""

from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException

from src.adapters.docker import DockerAdapter

router = APIRouter()

# Initialize Docker adapter
docker_adapter = DockerAdapter()


@router.get("/status")
async def get_docker_status() -> Dict[str, int]:
    """Get Docker container status summary."""
    try:
        return await docker_adapter.get_container_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get Docker status: {str(e)}")


@router.get("/containers")
async def get_containers() -> Dict[str, Any]:
    """Get detailed container information."""
    try:
        containers = await docker_adapter.get_containers()
        return {"containers": containers}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get containers: {str(e)}")


@router.get("/containers/{container_id}")
async def get_container_details(container_id: str) -> Dict[str, Any]:
    """Get detailed information about a specific container."""
    try:
        containers = await docker_adapter.get_containers()
        container = next((c for c in containers if c["id"] == container_id), None)
        
        if not container:
            raise HTTPException(status_code=404, detail="Container not found")
        
        return {"container": container}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get container details: {str(e)}")

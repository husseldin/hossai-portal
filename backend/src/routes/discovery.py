"""
Service discovery API routes
"""

from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException

from src.services.discovery import DiscoveryService

router = APIRouter()

# Initialize discovery service
discovery_service = DiscoveryService()


@router.get("/services")
async def get_discovered_services() -> Dict[str, Any]:
    """Get list of discovered services."""
    try:
        services = await discovery_service.discover_services()
        return {"services": services}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to discover services: {str(e)}")


@router.get("/services/{service_type}")
async def get_services_by_type(service_type: str) -> Dict[str, Any]:
    """Get services filtered by type."""
    try:
        all_services = await discovery_service.discover_services()
        filtered_services = [s for s in all_services if s["type"] == service_type]
        return {"services": filtered_services, "type": service_type}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get services by type: {str(e)}")

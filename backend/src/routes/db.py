"""
Database API routes
"""

from typing import Any, Dict

from fastapi import APIRouter, HTTPException

from src.adapters.db import DatabaseAdapter

router = APIRouter()

# Initialize database adapter
db_adapter = DatabaseAdapter()


@router.get("/health")
async def get_database_health() -> Dict[str, Any]:
    """Get database health status."""
    try:
        return await db_adapter.get_health_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get database health: {str(e)}")


@router.get("/status")
async def get_database_status() -> Dict[str, Any]:
    """Get database availability status."""
    try:
        is_available = await db_adapter.is_available()
        return {"available": is_available}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get database status: {str(e)}")

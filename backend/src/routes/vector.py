"""
Vector database API routes
"""

from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException

from src.adapters.vector import VectorAdapter

router = APIRouter()

# Initialize vector adapter
vector_adapter = VectorAdapter()


@router.get("/collections")
async def get_collections() -> Dict[str, Any]:
    """Get list of vector collections."""
    try:
        collections = await vector_adapter.get_collections()
        return {"collections": collections}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get collections: {str(e)}")


@router.get("/collections/{collection_name}")
async def get_collection_info(collection_name: str) -> Dict[str, Any]:
    """Get detailed information about a specific collection."""
    try:
        collection_info = await vector_adapter.get_collection_info(collection_name)
        
        if not collection_info:
            raise HTTPException(status_code=404, detail="Collection not found")
        
        return {"collection": collection_info}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get collection info: {str(e)}")


@router.get("/health")
async def get_vector_health() -> Dict[str, Any]:
    """Get vector database health status."""
    try:
        is_available = await vector_adapter.is_available()
        collections = await vector_adapter.get_collections() if is_available else []
        
        return {
            "available": is_available,
            "collections_count": len(collections),
            "collections": collections,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get vector health: {str(e)}")

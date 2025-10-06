"""
Vector database adapter for Qdrant
"""

import asyncio
from typing import Any, Dict, List, Optional

import httpx
import structlog
from qdrant_client import QdrantClient
from qdrant_client.http import models

from src.core.config import get_settings

logger = structlog.get_logger(__name__)
settings = get_settings()


class VectorAdapter:
    """Adapter for Qdrant vector database operations."""
    
    def __init__(self):
        self.qdrant_url = settings.qdrant_url
        self.cache_ttl = settings.cache_ttl
        self._cache: Dict[str, Any] = {}
        self._cache_timestamps: Dict[str, float] = {}
        self._client: Optional[QdrantClient] = None
    
    def _get_client(self) -> QdrantClient:
        """Get Qdrant client instance."""
        if self._client is None:
            try:
                self._client = QdrantClient(url=self.qdrant_url)
            except Exception as e:
                logger.error("Failed to create Qdrant client", error=str(e))
                raise
        return self._client
    
    async def get_collections(self) -> List[Dict[str, Any]]:
        """Get list of collections with metadata."""
        cache_key = "collections"
        
        if self._is_cached(cache_key):
            return self._cache[cache_key]
        
        try:
            client = self._get_client()
            collections = client.get_collections()
            
            result = []
            for collection in collections.collections:
                collection_info = {
                    "name": collection.name,
                    "status": collection.status.value if collection.status else "unknown",
                    "vectors_count": collection.vectors_count or 0,
                    "indexed_vectors_count": collection.indexed_vectors_count or 0,
                    "points_count": collection.points_count or 0,
                    "segments_count": collection.segments_count or 0,
                    "disk_data_size": collection.disk_data_size or 0,
                    "ram_data_size": collection.ram_data_size or 0,
                }
                result.append(collection_info)
            
            self._cache[cache_key] = result
            self._cache_timestamps[cache_key] = asyncio.get_event_loop().time()
            
            return result
            
        except Exception as e:
            logger.error("Failed to get collections", error=str(e))
            return []
    
    async def get_collection_info(self, collection_name: str) -> Optional[Dict[str, Any]]:
        """Get detailed information about a specific collection."""
        try:
            client = self._get_client()
            collection_info = client.get_collection(collection_name)
            
            return {
                "name": collection_info.config.params.vectors.size if collection_info.config.params.vectors else 0,
                "vectors_count": collection_info.vectors_count or 0,
                "indexed_vectors_count": collection_info.indexed_vectors_count or 0,
                "points_count": collection_info.points_count or 0,
                "segments_count": collection_info.segments_count or 0,
                "disk_data_size": collection_info.disk_data_size or 0,
                "ram_data_size": collection_info.ram_data_size or 0,
                "status": collection_info.status.value if collection_info.status else "unknown",
            }
            
        except Exception as e:
            logger.error(f"Failed to get collection info for {collection_name}", error=str(e))
            return None
    
    async def is_available(self) -> bool:
        """Check if Qdrant is available."""
        try:
            client = self._get_client()
            # Simple health check by getting collections
            client.get_collections()
            return True
        except Exception as e:
            logger.warning("Qdrant is not available", error=str(e))
            return False
    
    def _is_cached(self, key: str) -> bool:
        """Check if data is cached and not expired."""
        if key not in self._cache or key not in self._cache_timestamps:
            return False
        
        current_time = asyncio.get_event_loop().time()
        return (current_time - self._cache_timestamps[key]) < self.cache_ttl

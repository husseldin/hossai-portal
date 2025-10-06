"""
Database adapter for PostgreSQL
"""

import asyncio
from typing import Any, Dict, Optional

import psycopg2
import structlog
from psycopg2.extras import RealDictCursor

from src.core.config import get_settings

logger = structlog.get_logger(__name__)
settings = get_settings()


class DatabaseAdapter:
    """Adapter for PostgreSQL database operations."""
    
    def __init__(self):
        self.pg_dsn = settings.pg_dsn
        self.cache_ttl = settings.cache_ttl
        self._cache: Dict[str, Any] = {}
        self._cache_timestamps: Dict[str, float] = {}
    
    async def get_health_status(self) -> Dict[str, Any]:
        """Get database health status."""
        cache_key = "db_health"
        
        if self._is_cached(cache_key):
            return self._cache[cache_key]
        
        try:
            with psycopg2.connect(self.pg_dsn) as conn:
                with conn.cursor(cursor_factory=RealDictCursor) as cur:
                    # Get basic connection info
                    cur.execute("SELECT version() as version, now() as current_time")
                    version_info = cur.fetchone()
                    
                    # Get connection count
                    cur.execute("""
                        SELECT count(*) as connection_count 
                        FROM pg_stat_activity 
                        WHERE state = 'active'
                    """)
                    conn_count = cur.fetchone()
                    
                    # Get uptime (approximate)
                    cur.execute("""
                        SELECT 
                            extract(epoch from (now() - pg_postmaster_start_time())) as uptime_seconds
                    """)
                    uptime_info = cur.fetchone()
                    
                    result = {
                        "status": "ok",
                        "connections": conn_count["connection_count"] if conn_count else 0,
                        "uptime": self._format_uptime(uptime_info["uptime_seconds"]) if uptime_info else "unknown",
                        "version": version_info["version"] if version_info else "unknown",
                    }
                    
                    self._cache[cache_key] = result
                    self._cache_timestamps[cache_key] = asyncio.get_event_loop().time()
                    
                    return result
                    
        except Exception as e:
            logger.error("Failed to get database health", error=str(e))
            return {
                "status": "down",
                "connections": 0,
                "uptime": "unknown",
                "version": "unknown",
                "error": str(e),
            }
    
    async def is_available(self) -> bool:
        """Check if database is available."""
        try:
            with psycopg2.connect(self.pg_dsn) as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT 1")
                    return True
        except Exception as e:
            logger.warning("Database is not available", error=str(e))
            return False
    
    def _format_uptime(self, seconds: float) -> str:
        """Format uptime in seconds to human readable format."""
        if seconds < 60:
            return f"{int(seconds)}s"
        elif seconds < 3600:
            minutes = int(seconds / 60)
            return f"{minutes}m"
        elif seconds < 86400:
            hours = int(seconds / 3600)
            return f"{hours}h"
        else:
            days = int(seconds / 86400)
            hours = int((seconds % 86400) / 3600)
            return f"{days}d {hours}h"
    
    def _is_cached(self, key: str) -> bool:
        """Check if data is cached and not expired."""
        if key not in self._cache or key not in self._cache_timestamps:
            return False
        
        current_time = asyncio.get_event_loop().time()
        return (current_time - self._cache_timestamps[key]) < self.cache_ttl

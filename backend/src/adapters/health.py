"""
Health monitoring adapter for Prometheus metrics
"""

import asyncio
from typing import Any, Dict, Optional

import httpx
import structlog
from prometheus_client import CollectorRegistry, Gauge, generate_latest

from src.core.config import get_settings

logger = structlog.get_logger(__name__)
settings = get_settings()


class HealthAdapter:
    """Adapter for collecting health metrics from Prometheus."""
    
    def __init__(self):
        self.prom_url = settings.prom_url
        self.cache_ttl = settings.cache_ttl
        self._cache: Dict[str, Any] = {}
        self._cache_timestamps: Dict[str, float] = {}
    
    async def get_host_metrics(self) -> Dict[str, Any]:
        """Get host metrics from Prometheus."""
        cache_key = "host_metrics"
        
        if self._is_cached(cache_key):
            return self._cache[cache_key]
        
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                # Query Prometheus for system metrics
                queries = {
                    "cpu_usage": "100 - (avg by (instance) (rate(node_cpu_seconds_total{mode=\"idle\"}[5m])) * 100)",
                    "memory_usage": "100 * (1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes))",
                    "disk_usage": "100 * (1 - (node_filesystem_avail_bytes{fstype!=\"tmpfs\"} / node_filesystem_size_bytes{fstype!=\"tmpfs\"}))",
                    "network_in": "rate(node_network_receive_bytes_total[5m])",
                    "network_out": "rate(node_network_transmit_bytes_total[5m])",
                }
                
                metrics = {}
                for metric_name, query in queries.items():
                    try:
                        response = await client.get(
                            f"{self.prom_url}/api/v1/query",
                            params={"query": query}
                        )
                        response.raise_for_status()
                        
                        data = response.json()
                        if data["status"] == "success" and data["data"]["result"]:
                            value = float(data["data"]["result"][0]["value"][1])
                            metrics[metric_name] = round(value, 2)
                        else:
                            metrics[metric_name] = 0.0
                    except Exception as e:
                        logger.warning(f"Failed to get {metric_name}", error=str(e))
                        metrics[metric_name] = 0.0
                
                # Normalize metric names for API response
                result = {
                    "cpu": metrics.get("cpu_usage", 0.0),
                    "mem_used": metrics.get("memory_usage", 0.0),
                    "disk_used": metrics.get("disk_usage", 0.0),
                    "net_in": metrics.get("network_in", 0.0),
                    "net_out": metrics.get("network_out", 0.0),
                }
                
                self._cache[cache_key] = result
                self._cache_timestamps[cache_key] = asyncio.get_event_loop().time()
                
                return result
                
        except Exception as e:
            logger.error("Failed to get host metrics", error=str(e))
            return {
                "cpu": 0.0,
                "mem_used": 0.0,
                "disk_used": 0.0,
                "net_in": 0.0,
                "net_out": 0.0,
            }
    
    def _is_cached(self, key: str) -> bool:
        """Check if data is cached and not expired."""
        if key not in self._cache or key not in self._cache_timestamps:
            return False
        
        current_time = asyncio.get_event_loop().time()
        return (current_time - self._cache_timestamps[key]) < self.cache_ttl

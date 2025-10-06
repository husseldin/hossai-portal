"""
Docker adapter for container management and monitoring
"""

import asyncio
from typing import Any, Dict, List, Optional

import docker
import structlog

from src.core.config import get_settings

logger = structlog.get_logger(__name__)
settings = get_settings()


class DockerAdapter:
    """Adapter for Docker container management and monitoring."""
    
    def __init__(self):
        self.docker_socket = settings.docker_socket
        self.cache_ttl = settings.cache_ttl
        self._cache: Dict[str, Any] = {}
        self._cache_timestamps: Dict[str, float] = {}
        self._client: Optional[docker.DockerClient] = None
    
    def _get_client(self) -> docker.DockerClient:
        """Get Docker client instance."""
        if self._client is None:
            try:
                self._client = docker.from_env()
            except Exception as e:
                logger.error("Failed to create Docker client", error=str(e))
                raise
        return self._client
    
    async def get_container_status(self) -> Dict[str, int]:
        """Get container status summary."""
        cache_key = "container_status"
        
        if self._is_cached(cache_key):
            return self._cache[cache_key]
        
        try:
            client = self._get_client()
            containers = client.containers.list(all=True)
            
            total = len(containers)
            running = len([c for c in containers if c.status == "running"])
            stopped = total - running
            
            result = {
                "total": total,
                "running": running,
                "stopped": stopped,
            }
            
            self._cache[cache_key] = result
            self._cache_timestamps[cache_key] = asyncio.get_event_loop().time()
            
            return result
            
        except Exception as e:
            logger.error("Failed to get container status", error=str(e))
            return {"total": 0, "running": 0, "stopped": 0}
    
    async def get_containers(self) -> List[Dict[str, Any]]:
        """Get detailed container information."""
        cache_key = "containers"
        
        if self._is_cached(cache_key):
            return self._cache[cache_key]
        
        try:
            client = self._get_client()
            containers = client.containers.list(all=True)
            
            result = []
            for container in containers:
                container_info = {
                    "id": container.short_id,
                    "name": container.name,
                    "status": container.status,
                    "image": container.image.tags[0] if container.image.tags else container.image.short_id,
                    "created": container.attrs["Created"],
                    "ports": self._extract_ports(container.attrs.get("NetworkSettings", {}).get("Ports", {})),
                    "labels": container.labels,
                }
                result.append(container_info)
            
            self._cache[cache_key] = result
            self._cache_timestamps[cache_key] = asyncio.get_event_loop().time()
            
            return result
            
        except Exception as e:
            logger.error("Failed to get containers", error=str(e))
            return []
    
    def _extract_ports(self, ports: Dict[str, Any]) -> List[Dict[str, str]]:
        """Extract port information from Docker port mapping."""
        port_list = []
        for container_port, host_bindings in ports.items():
            if host_bindings:
                for binding in host_bindings:
                    port_list.append({
                        "container_port": container_port,
                        "host_ip": binding.get("HostIp", "0.0.0.0"),
                        "host_port": binding.get("HostPort", ""),
                    })
        return port_list
    
    def _is_cached(self, key: str) -> bool:
        """Check if data is cached and not expired."""
        if key not in self._cache or key not in self._cache_timestamps:
            return False
        
        current_time = asyncio.get_event_loop().time()
        return (current_time - self._cache_timestamps[key]) < self.cache_ttl

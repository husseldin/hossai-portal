"""
Service discovery for auto-detecting available services
"""

import asyncio
from datetime import datetime
from typing import Any, Dict, List, Optional

import httpx
import structlog

from src.adapters.docker import DockerAdapter
from src.core.config import get_settings

logger = structlog.get_logger(__name__)
settings = get_settings()


class DiscoveryService:
    """Service for discovering and registering available services."""
    
    def __init__(self):
        self.cache_ttl = settings.cache_ttl
        self._cache: Dict[str, Any] = {}
        self._cache_timestamps: Dict[str, float] = {}
        self._docker_adapter = DockerAdapter()
        self._static_services = self._load_static_services()
    
    def _load_static_services(self) -> List[Dict[str, Any]]:
        """Load static service definitions."""
        return [
            {
                "id": "srv-prometheus",
                "type": "metrics",
                "name": "prometheus",
                "url": settings.prom_url,
                "capabilities": ["query", "metrics"],
                "discovery_method": "static",
            },
            {
                "id": "srv-qdrant",
                "type": "vector",
                "name": "qdrant",
                "url": settings.qdrant_url,
                "capabilities": ["collections", "search"],
                "discovery_method": "static",
            },
            {
                "id": "srv-postgres",
                "type": "database",
                "name": "postgres",
                "url": settings.pg_dsn.split("@")[-1] if "@" in settings.pg_dsn else "localhost:5432",
                "capabilities": ["sql", "transactions"],
                "discovery_method": "static",
            },
        ]
    
    async def discover_services(self) -> List[Dict[str, Any]]:
        """Discover all available services."""
        cache_key = "discovered_services"
        
        if self._is_cached(cache_key):
            return self._cache[cache_key]
        
        try:
            discovered_services = []
            
            # Add static services
            for service in self._static_services:
                service_copy = service.copy()
                service_copy["last_seen"] = datetime.utcnow().isoformat()
                service_copy["status"] = await self._check_service_health(service_copy)
                discovered_services.append(service_copy)
            
            # Discover Docker-based services
            docker_services = await self._discover_docker_services()
            discovered_services.extend(docker_services)
            
            # Discover network services
            network_services = await self._discover_network_services()
            discovered_services.extend(network_services)
            
            # Remove duplicates based on service ID
            unique_services = {}
            for service in discovered_services:
                unique_services[service["id"]] = service
            
            result = list(unique_services.values())
            
            self._cache[cache_key] = result
            self._cache_timestamps[cache_key] = asyncio.get_event_loop().time()
            
            return result
            
        except Exception as e:
            logger.error("Failed to discover services", error=str(e))
            return []
    
    async def _discover_docker_services(self) -> List[Dict[str, Any]]:
        """Discover services running in Docker containers."""
        try:
            containers = await self._docker_adapter.get_containers()
            services = []
            
            for container in containers:
                if container["status"] != "running":
                    continue
                
                # Check for service labels
                labels = container.get("labels", {})
                service_type = labels.get("service.type", "unknown")
                service_name = labels.get("service.name", container["name"])
                service_port = labels.get("service.port", "80")
                
                if service_type != "unknown":
                    service = {
                        "id": f"srv-docker-{container['id']}",
                        "type": service_type,
                        "name": service_name,
                        "url": f"http://localhost:{service_port}",
                        "capabilities": labels.get("service.capabilities", "").split(",") if labels.get("service.capabilities") else [],
                        "discovery_method": "docker",
                        "container_id": container["id"],
                        "last_seen": datetime.utcnow().isoformat(),
                        "status": "running",
                    }
                    services.append(service)
            
            return services
            
        except Exception as e:
            logger.error("Failed to discover Docker services", error=str(e))
            return []
    
    async def _discover_network_services(self) -> List[Dict[str, Any]]:
        """Discover services by scanning common ports."""
        # This is a simplified implementation
        # In a real scenario, you might want to scan specific ports or use service discovery protocols
        common_ports = {
            3000: {"type": "web", "name": "web-app"},
            8000: {"type": "api", "name": "api-server"},
            8001: {"type": "mlx", "name": "mlx-server"},
            11434: {"type": "ollama", "name": "ollama"},
        }
        
        services = []
        for port, service_info in common_ports.items():
            try:
                async with httpx.AsyncClient(timeout=2.0) as client:
                    response = await client.get(f"http://localhost:{port}/health")
                    if response.status_code == 200:
                        service = {
                            "id": f"srv-network-{port}",
                            "type": service_info["type"],
                            "name": service_info["name"],
                            "url": f"http://localhost:{port}",
                            "capabilities": ["http"],
                            "discovery_method": "network",
                            "last_seen": datetime.utcnow().isoformat(),
                            "status": "running",
                        }
                        services.append(service)
            except Exception:
                # Service not available on this port
                continue
        
        return services
    
    async def _check_service_health(self, service: Dict[str, Any]) -> str:
        """Check if a service is healthy."""
        try:
            url = service["url"]
            if not url.startswith("http"):
                url = f"http://{url}"
            
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(f"{url}/health")
                if response.status_code == 200:
                    return "healthy"
                else:
                    return "degraded"
        except Exception:
            return "unhealthy"
    
    def _is_cached(self, key: str) -> bool:
        """Check if data is cached and not expired."""
        if key not in self._cache or key not in self._cache_timestamps:
            return False
        
        current_time = asyncio.get_event_loop().time()
        return (current_time - self._cache_timestamps[key]) < self.cache_ttl

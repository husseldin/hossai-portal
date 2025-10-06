"""
LLM adapters for MLX and Ollama
"""

import asyncio
import time
from typing import Any, Dict, List, Optional

import httpx
import structlog

from src.core.config import get_settings

logger = structlog.get_logger(__name__)
settings = get_settings()


class ModelAdapter:
    """Base adapter for LLM providers."""
    
    def __init__(self, provider: str, base_url: str):
        self.provider = provider
        self.base_url = base_url
        self.cache_ttl = settings.cache_ttl
        self._cache: Dict[str, Any] = {}
        self._cache_timestamps: Dict[str, float] = {}
    
    async def list_models(self) -> List[Dict[str, Any]]:
        """List available models."""
        raise NotImplementedError
    
    async def load_model(self, model_name: str) -> Dict[str, Any]:
        """Load a model."""
        raise NotImplementedError
    
    async def unload_model(self, model_name: str) -> Dict[str, Any]:
        """Unload a model."""
        raise NotImplementedError
    
    async def query_model(self, model_name: str, input_text: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Query a model."""
        raise NotImplementedError
    
    def _is_cached(self, key: str) -> bool:
        """Check if data is cached and not expired."""
        if key not in self._cache or key not in self._cache_timestamps:
            return False
        
        current_time = asyncio.get_event_loop().time()
        return (current_time - self._cache_timestamps[key]) < self.cache_ttl


class MLXAdapter(ModelAdapter):
    """Adapter for MLX (Apple Silicon optimized) models."""
    
    def __init__(self):
        super().__init__("mlx", settings.mlx_api_url)
    
    async def list_models(self) -> List[Dict[str, Any]]:
        """List available MLX models."""
        cache_key = "mlx_models"
        
        if self._is_cached(cache_key):
            return self._cache[cache_key]
        
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                # Try to get models from MLX server
                response = await client.get(f"{self.base_url}/v1/models")
                if response.status_code == 200:
                    data = response.json()
                    models = []
                    for model in data.get("data", []):
                        models.append({
                            "name": model.get("id", "unknown"),
                            "provider": self.provider,
                            "status": "available",
                            "object": model.get("object", "model"),
                        })
                    
                    self._cache[cache_key] = models
                    self._cache_timestamps[cache_key] = asyncio.get_event_loop().time()
                    
                    return models
                else:
                    # Fallback to static list if server doesn't support /models endpoint
                    return self._get_static_models()
        except Exception as e:
            logger.warning(f"Failed to list MLX models: {e}")
            return self._get_static_models()
    
    def _get_static_models(self) -> List[Dict[str, Any]]:
        """Get static list of MLX models."""
        return [
            {
                "name": "mlx-mistral-7b",
                "provider": self.provider,
                "status": "available",
                "object": "model",
            },
            {
                "name": "mlx-llama-7b",
                "provider": self.provider,
                "status": "available",
                "object": "model",
            },
        ]
    
    async def load_model(self, model_name: str) -> Dict[str, Any]:
        """Load an MLX model (if supported by server)."""
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.base_url}/v1/models/load",
                    json={"model": model_name}
                )
                if response.status_code == 200:
                    return {"status": "loaded", "model": model_name}
                else:
                    return {"status": "not_supported", "model": model_name}
        except Exception as e:
            logger.warning(f"Failed to load MLX model {model_name}: {e}")
            return {"status": "error", "model": model_name, "error": str(e)}
    
    async def unload_model(self, model_name: str) -> Dict[str, Any]:
        """Unload an MLX model (if supported by server)."""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(
                    f"{self.base_url}/v1/models/unload",
                    json={"model": model_name}
                )
                if response.status_code == 200:
                    return {"status": "unloaded", "model": model_name}
                else:
                    return {"status": "not_supported", "model": model_name}
        except Exception as e:
            logger.warning(f"Failed to unload MLX model {model_name}: {e}")
            return {"status": "error", "model": model_name, "error": str(e)}
    
    async def query_model(self, model_name: str, input_text: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Query an MLX model using OpenAI-compatible API."""
        start_time = time.time()
        
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                payload = {
                    "model": model_name,
                    "messages": [{"role": "user", "content": input_text}],
                    "max_tokens": params.get("max_tokens", 100) if params else 100,
                    "temperature": params.get("temperature", 0.7) if params else 0.7,
                }
                
                response = await client.post(
                    f"{self.base_url}/v1/chat/completions",
                    json=payload
                )
                response.raise_for_status()
                
                data = response.json()
                latency_ms = int((time.time() - start_time) * 1000)
                
                return {
                    "provider": self.provider,
                    "model": model_name,
                    "latency_ms": latency_ms,
                    "output_text": data["choices"][0]["message"]["content"],
                    "tokens": {
                        "prompt": data.get("usage", {}).get("prompt_tokens", 0),
                        "completion": data.get("usage", {}).get("completion_tokens", 0),
                    },
                }
        except Exception as e:
            logger.error(f"Failed to query MLX model {model_name}: {e}")
            raise


class OllamaAdapter(ModelAdapter):
    """Adapter for Ollama models."""
    
    def __init__(self):
        super().__init__("ollama", settings.ollama_api_url)
    
    async def list_models(self) -> List[Dict[str, Any]]:
        """List available Ollama models."""
        cache_key = "ollama_models"
        
        if self._is_cached(cache_key):
            return self._cache[cache_key]
        
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(f"{self.base_url}/api/tags")
                response.raise_for_status()
                
                data = response.json()
                models = []
                for model in data.get("models", []):
                    models.append({
                        "name": model.get("name", "unknown"),
                        "provider": self.provider,
                        "status": "available",
                        "size": model.get("size", 0),
                        "modified_at": model.get("modified_at"),
                    })
                
                self._cache[cache_key] = models
                self._cache_timestamps[cache_key] = asyncio.get_event_loop().time()
                
                return models
        except Exception as e:
            logger.warning(f"Failed to list Ollama models: {e}")
            return []
    
    async def load_model(self, model_name: str) -> Dict[str, Any]:
        """Load an Ollama model (pull if not present)."""
        try:
            async with httpx.AsyncClient(timeout=300.0) as client:  # 5 minute timeout for model pulling
                response = await client.post(
                    f"{self.base_url}/api/pull",
                    json={"name": model_name}
                )
                response.raise_for_status()
                
                return {"status": "loaded", "model": model_name}
        except Exception as e:
            logger.warning(f"Failed to load Ollama model {model_name}: {e}")
            return {"status": "error", "model": model_name, "error": str(e)}
    
    async def unload_model(self, model_name: str) -> Dict[str, Any]:
        """Unload an Ollama model (no-op as Ollama manages memory automatically)."""
        return {"status": "not_supported", "model": model_name, "note": "Ollama manages memory automatically"}
    
    async def query_model(self, model_name: str, input_text: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Query an Ollama model."""
        start_time = time.time()
        
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                payload = {
                    "model": model_name,
                    "prompt": input_text,
                    "stream": False,
                    "options": {
                        "temperature": params.get("temperature", 0.7) if params else 0.7,
                        "num_predict": params.get("max_tokens", 100) if params else 100,
                    }
                }
                
                response = await client.post(
                    f"{self.base_url}/api/generate",
                    json=payload
                )
                response.raise_for_status()
                
                data = response.json()
                latency_ms = int((time.time() - start_time) * 1000)
                
                return {
                    "provider": self.provider,
                    "model": model_name,
                    "latency_ms": latency_ms,
                    "output_text": data.get("response", ""),
                    "tokens": {
                        "prompt": data.get("prompt_eval_count", 0),
                        "completion": data.get("eval_count", 0),
                    },
                }
        except Exception as e:
            logger.error(f"Failed to query Ollama model {model_name}: {e}")
            raise

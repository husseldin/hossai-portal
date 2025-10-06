"""
LLM models API routes
"""

from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from src.adapters.models import MLXAdapter, OllamaAdapter

router = APIRouter()

# Initialize model adapters
mlx_adapter = MLXAdapter()
ollama_adapter = OllamaAdapter()


class ModelLoadRequest(BaseModel):
    provider: str
    name: str


class ModelUnloadRequest(BaseModel):
    provider: str
    name: str


class ModelQueryRequest(BaseModel):
    provider: str
    name: str
    input: str
    params: Optional[Dict[str, Any]] = None


@router.get("/list")
async def list_models() -> Dict[str, Any]:
    """Get list of available models from all providers."""
    try:
        # Get models from both providers
        mlx_models = await mlx_adapter.list_models()
        ollama_models = await ollama_adapter.list_models()
        
        # Merge and deduplicate by name
        all_models = mlx_models + ollama_models
        unique_models = {}
        
        for model in all_models:
            model_name = model["name"]
            if model_name not in unique_models:
                unique_models[model_name] = model
            else:
                # Prefer the one with more details
                if len(model) > len(unique_models[model_name]):
                    unique_models[model_name] = model
        
        return {"models": list(unique_models.values())}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list models: {str(e)}")


@router.post("/load")
async def load_model(request: ModelLoadRequest) -> Dict[str, Any]:
    """Load a model from the specified provider."""
    try:
        if request.provider == "mlx":
            return await mlx_adapter.load_model(request.name)
        elif request.provider == "ollama":
            return await ollama_adapter.load_model(request.name)
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported provider: {request.provider}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load model: {str(e)}")


@router.delete("/unload")
async def unload_model(request: ModelUnloadRequest) -> Dict[str, Any]:
    """Unload a model from the specified provider."""
    try:
        if request.provider == "mlx":
            return await mlx_adapter.unload_model(request.name)
        elif request.provider == "ollama":
            return await ollama_adapter.unload_model(request.name)
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported provider: {request.provider}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to unload model: {str(e)}")


@router.post("/query")
async def query_model(request: ModelQueryRequest) -> Dict[str, Any]:
    """Query a model from the specified provider."""
    try:
        if request.provider == "mlx":
            return await mlx_adapter.query_model(request.name, request.input, request.params)
        elif request.provider == "ollama":
            return await ollama_adapter.query_model(request.name, request.input, request.params)
        else:
            raise HTTPException(status_code=400, detail=f"Unsupported provider: {request.provider}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to query model: {str(e)}")


@router.get("/providers")
async def get_providers() -> Dict[str, Any]:
    """Get list of available model providers."""
    return {
        "providers": [
            {
                "name": "mlx",
                "description": "Apple Silicon optimized models",
                "base_url": mlx_adapter.base_url,
            },
            {
                "name": "ollama",
                "description": "GGUF/Metal models",
                "base_url": ollama_adapter.base_url,
            },
        ]
    }

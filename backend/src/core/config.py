"""
Configuration management using Pydantic Settings
"""

from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Application
    version: str = "0.1.0-poc"
    debug: bool = Field(default=False, description="Enable debug mode")
    
    # Server
    host: str = Field(default="0.0.0.0", description="Server host")
    port: int = Field(default=9000, description="Server port")
    
    # CORS
    allowed_origins: List[str] = Field(
        default=["http://localhost:3001", "http://localhost:3002", "http://localhost:3003"],
        description="Allowed CORS origins"
    )
    
    # External Services
    prom_url: str = Field(default="http://localhost:9091", description="Prometheus URL")
    docker_socket: str = Field(default="/var/run/docker.sock", description="Docker socket path")
    qdrant_url: str = Field(default="http://localhost:6334", description="Qdrant URL")
    pg_dsn: str = Field(
        default="postgresql://user:pass@localhost:5433/postgres",
        description="PostgreSQL connection string"
    )
    
    # MLX and Ollama
    mlx_api_url: str = Field(default="http://localhost:8001", description="MLX API URL")
    ollama_api_url: str = Field(default="http://localhost:11434", description="Ollama API URL")
    
    # Cache
    cache_ttl: int = Field(default=10, description="Cache TTL in seconds")
    
    # Logging
    log_level: str = Field(default="INFO", description="Logging level")
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()

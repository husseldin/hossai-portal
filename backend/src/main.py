"""
OnePortal Gateway - Main FastAPI application
"""

import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator

import structlog
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from src.core.config import get_settings
from src.core.logging import setup_logging
from src.routes import health, discovery, docker, vector, db, models

# Setup structured logging
setup_logging()
logger = structlog.get_logger(__name__)

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan manager for startup/shutdown events."""
    # Startup
    logger.info("Starting OnePortal Gateway", version=settings.version)
    
    # Initialize any required services here
    # e.g., database connections, cache, etc.
    
    yield
    
    # Shutdown
    logger.info("Shutting down OnePortal Gateway")


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    app = FastAPI(
        title="OnePortal Gateway",
        description="Backend API for infrastructure management and monitoring",
        version=settings.version,
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
    )
    
    # CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # Include routers
    app.include_router(health.router, prefix="/api/health", tags=["health"])
    app.include_router(discovery.router, prefix="/api/discovery", tags=["discovery"])
    app.include_router(docker.router, prefix="/api/docker", tags=["docker"])
    app.include_router(vector.router, prefix="/api/vector", tags=["vector"])
    app.include_router(db.router, prefix="/api/db", tags=["database"])
    app.include_router(models.router, prefix="/api/models", tags=["models"])
    
    @app.get("/")
    async def root():
        """Root endpoint with basic API information."""
        return {
            "name": "OnePortal Gateway",
            "version": settings.version,
            "status": "running",
            "docs": "/docs",
        }
    
    @app.get("/health")
    async def health_check():
        """Basic health check endpoint."""
        return {"status": "healthy", "version": settings.version}
    
    return app


# Create the application instance
app = create_app()

if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "src.main:app",
        host="0.0.0.0",
        port=9000,
        reload=True,
        log_level="info",
    )

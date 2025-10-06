"""
Tests for health monitoring functionality
"""

import pytest
from unittest.mock import AsyncMock, patch
from fastapi.testclient import TestClient

from src.main import app
from src.adapters.health import HealthAdapter

client = TestClient(app)


class TestHealthAdapter:
    """Test cases for HealthAdapter."""
    
    @pytest.mark.asyncio
    async def test_get_host_metrics_success(self):
        """Test successful host metrics retrieval."""
        adapter = HealthAdapter()
        
        with patch('httpx.AsyncClient') as mock_client:
            mock_response = AsyncMock()
            mock_response.json.return_value = {
                "status": "success",
                "data": {
                    "result": [{"value": ["1234567890", "18.4"]}]
                }
            }
            mock_response.raise_for_status.return_value = None
            
            mock_client.return_value.__aenter__.return_value.get.return_value = mock_response
            
            result = await adapter.get_host_metrics()
            
            assert "cpu" in result
            assert "mem_used" in result
            assert "disk_used" in result
            assert "net_in" in result
            assert "net_out" in result
    
    @pytest.mark.asyncio
    async def test_get_host_metrics_failure(self):
        """Test host metrics retrieval failure."""
        adapter = HealthAdapter()
        
        with patch('httpx.AsyncClient') as mock_client:
            mock_client.return_value.__aenter__.return_value.get.side_effect = Exception("Connection failed")
            
            result = await adapter.get_host_metrics()
            
            # Should return default values on failure
            assert result["cpu"] == 0.0
            assert result["mem_used"] == 0.0
            assert result["disk_used"] == 0.0
            assert result["net_in"] == 0.0
            assert result["net_out"] == 0.0


class TestHealthEndpoints:
    """Test cases for health API endpoints."""
    
    def test_health_check(self):
        """Test basic health check endpoint."""
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "version" in data
    
    def test_root_endpoint(self):
        """Test root endpoint."""
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "OnePortal Gateway"
        assert "version" in data
        assert data["status"] == "running"
    
    @patch('src.routes.health.health_adapter.get_host_metrics')
    @patch('src.routes.health.docker_adapter.get_container_status')
    @patch('src.routes.health.vector_adapter.is_available')
    @patch('src.routes.health.db_adapter.is_available')
    def test_health_summary_success(self, mock_db_available, mock_vector_available, 
                                   mock_docker_status, mock_host_metrics):
        """Test successful health summary retrieval."""
        mock_host_metrics.return_value = {
            "cpu": 18.4,
            "mem_used": 32.2,
            "disk_used": 45.1,
            "net_in": 1.1,
            "net_out": 0.9
        }
        mock_docker_status.return_value = {"total": 8, "running": 7, "stopped": 1}
        mock_vector_available.return_value = True
        mock_db_available.return_value = True
        
        response = client.get("/api/health/summary")
        assert response.status_code == 200
        
        data = response.json()
        assert "host" in data
        assert "docker" in data
        assert "vector" in data
        assert "db" in data
        assert "models" in data
        assert "degraded" in data
        assert "errors" in data

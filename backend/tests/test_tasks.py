from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "Mahendra CSE Portal Enterprise ERP" in data["app"]

def test_unauthorized_tasks_access():
    response = client.get("/api/v1/tasks/")
    assert response.status_code == 401

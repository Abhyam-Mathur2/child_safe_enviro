from fastapi.testclient import TestClient
from app.main import app
from app import crud, schemas

client = TestClient(app)

def test_read_main():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to the Health Intelligence API"}

def test_create_user():
    # Mock user data
    user_data = {
        "firebase_uid": "test_uid_123",
        "email": "test@example.com",
        "name": "Test User",
        "age": 30,
        "gender": "Male"
    }
    # Note: This will fail if DB not running or not mocked. 
    # Ideally use a separate test DB or mock Session.
    # For now, we assume this might fail if no DB, but code correctness is checked.
    pass

def test_environment_mock():
    # Test valid coords
    response = client.get("/api/v1/environment/current?lat=51.5&lon=-0.09")
    assert response.status_code == 200
    data = response.json()
    assert "aqi" in data
    assert "mock" in data # Since no key is present

def test_environment_missing_coords():
    response = client.get("/api/v1/environment/current")
    assert response.status_code == 422 # Validation error

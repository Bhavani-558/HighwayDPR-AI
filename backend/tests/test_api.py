from uuid import uuid4

from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session
from fastapi.testclient import TestClient

from app.db.session import get_db


def project_payload(**updates):
    payload = {
        "project_name": "NH753B Sagbara to Netrang",
        "highway_number": "NH753B",
        "state": "Gujarat",
        "district": None,
        "section": "Sagbara to Netrang",
        "start_chainage": None,
        "end_chainage": None,
        "project_length_km": None,
        "estimated_cost_crore": None,
        "consultant": None,
        "description": None,
    }
    return {**payload, **updates}


def test_health_reports_connected_database(client: TestClient):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"backend": "healthy", "database": "connected"}


def test_health_reports_database_failure_as_unhealthy():
    class BrokenSession:
        def execute(self, _statement):
            raise OperationalError("SELECT 1", {}, RuntimeError("database unavailable"))

    def override_get_db():
        yield BrokenSession()

    from app.main import app

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as client:
            response = client.get("/api/v1/health")
        assert response.status_code == 503
        assert response.json() == {"backend": "healthy", "database": "disconnected"}
    finally:
        app.dependency_overrides.pop(get_db, None)


def test_create_and_retrieve_project(client: TestClient):
    created = client.post("/api/v1/projects", json=project_payload())
    assert created.status_code == 201
    project = created.json()
    assert project["project_name"] == "NH753B Sagbara to Netrang"
    assert project["highway_number"] == "NH753B"
    assert project["id"]
    assert project["created_at"]
    assert project["updated_at"]

    retrieved = client.get(f"/api/v1/projects/{project['id']}")
    assert retrieved.status_code == 200
    assert retrieved.json()["id"] == project["id"]


def test_list_projects(client: TestClient):
    assert client.get("/api/v1/projects").json() == []
    client.post("/api/v1/projects", json=project_payload())
    projects = client.get("/api/v1/projects")
    assert projects.status_code == 200
    assert len(projects.json()) == 1
    assert projects.json()[0]["project_name"] == "NH753B Sagbara to Netrang"


def test_update_project(client: TestClient):
    created = client.post("/api/v1/projects", json=project_payload())
    project_id = created.json()["id"]

    updated = client.put(
        f"/api/v1/projects/{project_id}",
        json=project_payload(project_name="Updated highway package", state="Maharashtra"),
    )
    assert updated.status_code == 200
    assert updated.json()["project_name"] == "Updated highway package"
    assert updated.json()["state"] == "Maharashtra"


def test_delete_project(client: TestClient):
    created = client.post("/api/v1/projects", json=project_payload())
    project_id = created.json()["id"]

    deleted = client.delete(f"/api/v1/projects/{project_id}")
    assert deleted.status_code == 204
    assert deleted.content == b""
    assert client.get(f"/api/v1/projects/{project_id}").status_code == 404


def test_invalid_project_input_is_rejected(client: TestClient):
    response = client.post("/api/v1/projects", json=project_payload(project_name="   "))
    assert response.status_code == 422


def test_nonexistent_project_returns_not_found(client: TestClient):
    missing_id = str(uuid4())
    assert client.get(f"/api/v1/projects/{missing_id}").status_code == 404
    assert client.put(
        f"/api/v1/projects/{missing_id}",
        json=project_payload(),
    ).status_code == 404
    assert client.delete(f"/api/v1/projects/{missing_id}").status_code == 404


def test_project_related_endpoints_return_empty_lists(client: TestClient):
    created = client.post("/api/v1/projects", json=project_payload())
    project_id = created.json()["id"]

    assert client.get(f"/api/v1/projects/{project_id}/documents").json() == []
    assert client.get(f"/api/v1/projects/{project_id}/findings").json() == []
    assert client.get(f"/api/v1/projects/{project_id}/history").json() == []


def test_project_related_endpoints_reject_unknown_project(client: TestClient):
    missing_id = str(uuid4())
    for resource in ("documents", "findings", "history"):
        response = client.get(f"/api/v1/projects/{missing_id}/{resource}")
        assert response.status_code == 404


def test_cors_allows_local_next_origin(client: TestClient):
    response = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:3000"

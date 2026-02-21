import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from main import app, _todos, _next_id


@pytest_asyncio.fixture(autouse=True)
async def reset_store():
    """Clear the in-memory store before each test."""
    import main
    main._todos.clear()
    main._next_id = 1
    yield


@pytest.fixture
def client():
    return AsyncClient(transport=ASGITransport(app=app), base_url="http://test")


async def test_list_todos_empty(client):
    async with client as c:
        resp = await c.get("/api/todos")
    assert resp.status_code == 200
    assert resp.json() == []


async def test_create_todo(client):
    async with client as c:
        resp = await c.post("/api/todos", json={"title": "Buy milk"})
    assert resp.status_code == 201
    data = resp.json()
    assert data["title"] == "Buy milk"
    assert data["done"] is False
    assert data["id"] == 1
    assert data["priority"] == "medium"  # default priority


async def test_create_todo_with_priority(client):
    async with client as c:
        resp = await c.post("/api/todos", json={"title": "Urgent task", "priority": "high"})
    assert resp.status_code == 201
    assert resp.json()["priority"] == "high"


async def test_update_priority(client):
    async with client as c:
        create = await c.post("/api/todos", json={"title": "Task"})
        todo_id = create.json()["id"]
        resp = await c.patch(f"/api/todos/{todo_id}", json={"priority": "low"})
    assert resp.status_code == 200
    assert resp.json()["priority"] == "low"


async def test_invalid_priority(client):
    async with client as c:
        resp = await c.post("/api/todos", json={"title": "Bad priority", "priority": "urgent"})
    assert resp.status_code == 422  # FastAPI validation error


async def test_list_todos_after_create(client):
    async with client as c:
        await c.post("/api/todos", json={"title": "Task A"})
        await c.post("/api/todos", json={"title": "Task B"})
        resp = await c.get("/api/todos")
    assert resp.status_code == 200
    titles = [t["title"] for t in resp.json()]
    assert titles == ["Task A", "Task B"]


async def test_toggle_done(client):
    async with client as c:
        create = await c.post("/api/todos", json={"title": "Walk dog"})
        todo_id = create.json()["id"]
        resp = await c.patch(f"/api/todos/{todo_id}", json={"done": True})
    assert resp.status_code == 200
    assert resp.json()["done"] is True


async def test_rename_todo(client):
    async with client as c:
        create = await c.post("/api/todos", json={"title": "Old name"})
        todo_id = create.json()["id"]
        resp = await c.patch(f"/api/todos/{todo_id}", json={"title": "New name"})
    assert resp.status_code == 200
    assert resp.json()["title"] == "New name"


async def test_delete_todo(client):
    async with client as c:
        create = await c.post("/api/todos", json={"title": "Delete me"})
        todo_id = create.json()["id"]
        del_resp = await c.delete(f"/api/todos/{todo_id}")
        list_resp = await c.get("/api/todos")
    assert del_resp.status_code == 204
    assert list_resp.json() == []


async def test_update_not_found(client):
    async with client as c:
        resp = await c.patch("/api/todos/999", json={"done": True})
    assert resp.status_code == 404


async def test_delete_not_found(client):
    async with client as c:
        resp = await c.delete("/api/todos/999")
    assert resp.status_code == 404

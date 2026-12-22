def test_list_tasks(client):
    res = client.get("/api/tasks")
    assert res.status_code == 200
    data = res.get_json()
    assert isinstance(data, list)
    assert len(data) == 4  # seeded

def test_create_task(client):
    res = client.post("/api/tasks", json={"title": "New task", "start_date": "2026-12-20", "end_date": "2026-12-22"})
    assert res.status_code == 201
    data = res.get_json()
    assert data["title"] == "New task"
    assert data["status"] == "Backlog"

def test_create_missing_title(client):
    res = client.post("/api/tasks", json={"start_date": "2026-12-20", "end_date": "2026-12-22"})
    assert res.status_code == 400

def test_update_task(client):
    tasks = client.get("/api/tasks").get_json()
    tid = tasks[0]["id"]
    res = client.patch(f"/api/tasks/{tid}", json={"status": "Done", "progress": 150})
    assert res.status_code == 200
    data = res.get_json()
    assert data["status"] == "Done"
    assert data["progress"] == 100

def test_update_invalid_status(client):
    tasks = client.get("/api/tasks").get_json()
    tid = tasks[0]["id"]
    res = client.patch(f"/api/tasks/{tid}", json={"status": "Nope"})
    assert res.status_code == 400

def test_update_not_found(client):
    res = client.patch("/api/tasks/9999", json={"status": "Done"})
    assert res.status_code == 404

def test_delete_task(client):
    tasks = client.get("/api/tasks").get_json()
    tid = tasks[0]["id"]
    res = client.delete(f"/api/tasks/{tid}")
    assert res.status_code == 204
    res2 = client.delete(f"/api/tasks/{tid}")
    assert res2.status_code == 404

def test_invalid_json(client):
    res = client.post("/api/tasks", data="not json", content_type="application/json")
    assert res.status_code == 400

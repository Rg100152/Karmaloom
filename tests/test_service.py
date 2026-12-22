from app.services import task_service


def test_list_sorted(app):
    with app.app_context():
        tasks = task_service.list_tasks()
        assert len(tasks) == 4


def test_create_and_delete(app):
    with app.app_context():
        t = task_service.create_task({"title": "X", "start_date": "2026-12-01", "end_date": "2026-12-02"})
        assert t["title"] == "X"
        assert task_service.delete_task(t["id"]) is True
        assert task_service.delete_task(t["id"]) is False


def test_update_clamp(app):
    with app.app_context():
        t = task_service.create_task({"title": "Y", "start_date": "2026-12-01", "end_date": "2026-12-02"})
        u = task_service.update_task(t["id"], {"progress": -5, "status": "Review"})
        assert u["progress"] == 0
        assert u["status"] == "Review"
        task_service.delete_task(t["id"])

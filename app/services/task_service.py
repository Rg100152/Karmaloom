from app.constants import (
    COLUMNS, PRIORITIES, ALLOWED_PATCH_FIELDS,
    STATUS_DEFAULT, PRIORITY_DEFAULT, ASSIGNEE_DEFAULT,
    PROGRESS_MIN, PROGRESS_MAX,
)
from app.db import get_db


def _row_to_dict(row):
    return {
        "id": row["id"],
        "title": row["title"],
        "assignee": row["assignee"],
        "priority": row["priority"],
        "status": row["status"],
        "start_date": row["start_date"],
        "end_date": row["end_date"],
        "progress": row["progress"],
        "created_at": row["created_at"],
    }


def _clamp_progress(value):
    try:
        v = int(value)
    except (TypeError, ValueError):
        return 0
    return max(PROGRESS_MIN, min(PROGRESS_MAX, v))


def list_tasks():
    db = get_db()
    rows = db.execute(
        "SELECT * FROM tasks ORDER BY start_date ASC, id DESC"
    ).fetchall()
    return [_row_to_dict(r) for r in rows]


def create_task(data):
    if not isinstance(data, dict):
        raise ValueError("Invalid payload")
    title = (data.get("title") or "").strip()
    if not title:
        raise ValueError("title is required")
    assignee = (data.get("assignee") or ASSIGNEE_DEFAULT).strip() or ASSIGNEE_DEFAULT
    priority = data.get("priority", PRIORITY_DEFAULT)
    if priority not in PRIORITIES:
        priority = PRIORITY_DEFAULT
    status = data.get("status", STATUS_DEFAULT)
    if status not in COLUMNS:
        status = STATUS_DEFAULT
    start_date = data.get("start_date")
    end_date = data.get("end_date")
    if not start_date or not end_date:
        raise ValueError("start_date and end_date are required")
    progress = _clamp_progress(data.get("progress", 0))

    db = get_db()
    cur = db.execute(
        """INSERT INTO tasks (title, assignee, priority, status, start_date, end_date, progress)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (title, assignee, priority, status, start_date, end_date, progress),
    )
    db.commit()
    row = db.execute("SELECT * FROM tasks WHERE id = ?", (cur.lastrowid,)).fetchone()
    return _row_to_dict(row)


def update_task(task_id, data):
    if not isinstance(data, dict) or not data:
        raise ValueError("Empty payload")
    fields = {}
    for key, val in data.items():
        if key not in ALLOWED_PATCH_FIELDS:
            continue
        if key == "title":
            v = (val or "").strip()
            if not v:
                raise ValueError("title cannot be empty")
            fields[key] = v
        elif key == "assignee":
            v = (val or "").strip()
            fields[key] = v or ASSIGNEE_DEFAULT
        elif key == "priority":
            fields[key] = val if val in PRIORITIES else PRIORITY_DEFAULT
        elif key == "status":
            if val not in COLUMNS:
                raise ValueError("invalid status")
            fields[key] = val
        elif key in ("start_date", "end_date"):
            if not val:
                raise ValueError(f"{key} cannot be empty")
            fields[key] = val
        elif key == "progress":
            fields[key] = _clamp_progress(val)

    if not fields:
        raise ValueError("No valid fields to update")

    db = get_db()
    existing = db.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    if existing is None:
        return None
    set_clause = ", ".join(f"{k} = ?" for k in fields)
    values = list(fields.values()) + [task_id]
    db.execute(f"UPDATE tasks SET {set_clause} WHERE id = ?", values)
    db.commit()
    row = db.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    return _row_to_dict(row)


def delete_task(task_id):
    db = get_db()
    existing = db.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    if existing is None:
        return False
    db.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    db.commit()
    return True

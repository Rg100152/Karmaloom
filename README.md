# ![Karmaloom logo](docs/logo.svg) Karmaloom

Kanban + Gantt task tracker. Flask + SQLite, dark glassmorphism UI.

## Screenshot

![Karmaloom screenshot](docs/screenshot.png)

## Demo

![Karmaloom demo](docs/demo.gif)

## Run locally

```bash
pip install -r requirements.txt
python -c "from app import create_app; create_app()"
# or
flask --app app:create_app run --port 5000
```

## Run with gunicorn

```bash
gunicorn "app:create_app()" --bind 0.0.0.0:5000
```

## Env vars

- `PORT` (default 5000)
- `KARMALOOM_DB` (default karmaloom.db)

## Tests

```bash
pytest -q
```

import os
import tempfile
import pytest
from app import create_app


@pytest.fixture
def app():
    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    os.remove(path)
    app = create_app({"DATABASE": path, "TESTING": True})
    yield app
    try:
        os.remove(path)
    except OSError:
        pass


@pytest.fixture
def client(app):
    return app.test_client()

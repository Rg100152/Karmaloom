import os
from flask import Flask
from app.config import Config
from app.db import close_db, init_db
from app.blueprints.views import views_bp
from app.blueprints.api import api_bp


def create_app(config=None):
    app = Flask(__name__, template_folder="../templates", static_folder="../static")
    app.config.from_object(Config)
    if config:
        app.config.update(config)

    db_path = app.config["DATABASE"]
    if not os.path.isabs(db_path):
        db_path = os.path.join(os.getcwd(), db_path)
    app.config["DATABASE"] = db_path

    app.teardown_appcontext(close_db)
    app.register_blueprint(views_bp)
    app.register_blueprint(api_bp, url_prefix="/api")

    with app.app_context():
        init_db()

    return app

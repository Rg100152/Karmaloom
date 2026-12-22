import os

class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "karmaloom-dev-secret")
    PORT = int(os.environ.get("PORT", 5000))
    DATABASE = os.environ.get("KARMALOOM_DB", "karmaloom.db")
    DEBUG = os.environ.get("FLASK_ENV", "production") == "development"

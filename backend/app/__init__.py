from __future__ import annotations

from flask import Flask
from flask_cors import CORS

from .config import DevelopmentConfig
from .extensions import db
from .routes.api import api_bp


def create_app() -> Flask:
    app = Flask(__name__)
    app.json.ensure_ascii = False
    app.config.from_object(DevelopmentConfig)

    db.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": app.config["FRONTEND_ORIGIN"]}})

    app.register_blueprint(api_bp, url_prefix="/api")

    return app

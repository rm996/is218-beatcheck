from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timezone
from uuid import uuid4

db = SQLAlchemy()


class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    display_name = db.Column(db.String(80), nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    session_token = db.Column(
        db.String(64), unique=True, nullable=False,
        default=lambda: uuid4().hex
    )

    def get_id(self):
        return self.session_token

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
        self.session_token = uuid4().hex

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)


class GameResult(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer, db.ForeignKey("user.id"), nullable=False
    )
    score = db.Column(db.Integer, nullable=False)
    total = db.Column(db.Integer, default=10, nullable=False)
    quiz_token = db.Column(db.String(64), unique=True, nullable=False)
    played_at = db.Column(
        db.DateTime, default=lambda: datetime.now(timezone.utc)
    )


class InteractiveResult(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    round_id = db.Column(db.String(64), nullable=False)
    mode = db.Column(db.String(12), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    total = db.Column(db.Integer, nullable=False)
    points = db.Column(db.Integer, nullable=False)
    streak = db.Column(db.Integer, nullable=False)
    played_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    __table_args__ = (db.UniqueConstraint("user_id", "round_id"),)

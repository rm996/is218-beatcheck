import os
import secrets
from flask import Flask, render_template, redirect, url_for, flash
from flask_login import (
    LoginManager, login_user, logout_user,
    login_required, current_user
)
from flask_wtf.csrf import CSRFProtect
from sqlalchemy.exc import IntegrityError
from models import db, User
from forms import RegisterForm, LoginForm


def create_app(config=None):
    app = Flask(__name__)
    app.config.update(
        SECRET_KEY=os.environ.get("SECRET_KEY") or secrets.token_hex(32),
        SQLALCHEMY_DATABASE_URI="sqlite:///beatcheck.db",
        SQLALCHEMY_TRACK_MODIFICATIONS=False
    )

    if config:
        app.config.update(config)

    db.init_app(app)
    CSRFProtect(app)

    login_manager = LoginManager(app)
    login_manager.login_view = "login"

    @login_manager.user_loader
    def load_user(token):
        return User.query.filter_by(session_token=token).first()

    @app.route("/")
    def index():
        return render_template("index.html")

    @app.route("/register", methods=["GET", "POST"])
    def register():
        if current_user.is_authenticated:
            return redirect(url_for("dashboard"))

        form = RegisterForm()

        if form.validate_on_submit():
            username = form.username.data.strip().lower()

            if User.query.filter_by(username=username).first():
                flash("Username already exists.")
            else:
                user = User(
                    username=username,
                    display_name=form.display_name.data.strip()
                )
                user.set_password(form.password.data)
                db.session.add(user)

                try:
                    db.session.commit()
                except IntegrityError:
                    db.session.rollback()
                    flash("Username already exists.")
                else:
                    flash("Account created. Please sign in.")
                    return redirect(url_for("login"))

        return render_template("register.html", form=form)

    @app.route("/login", methods=["GET", "POST"])
    def login():
        form = LoginForm()

        if form.validate_on_submit():
            user = User.query.filter_by(
                username=form.username.data.strip().lower()
            ).first()

            if user and user.check_password(form.password.data):
                login_user(user)
                return redirect(url_for("dashboard"))

            flash("Invalid username or password.")

        return render_template("login.html", form=form)

    @app.post("/logout")
    @login_required
    def logout():
        logout_user()
        return redirect(url_for("index"))

    @app.route("/dashboard")
    @login_required
    def dashboard():
        return render_template("dashboard.html")

    with app.app_context():
        db.create_all()

    return app


if __name__ == "__main__":
    create_app().run(port=5001)

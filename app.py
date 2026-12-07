import os
import secrets
from flask import Flask, render_template, redirect, url_for, flash
from flask_login import (
    LoginManager, login_user, logout_user,
    login_required, current_user
)
from flask_wtf.csrf import CSRFProtect
from sqlalchemy.exc import IntegrityError
from models import db, User, GameResult
from forms import RegisterForm, LoginForm, ProfileForm, PasswordForm
from flask import request, session, abort
from game import QUESTIONS, get_questions, calculate_score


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
        games = GameResult.query.filter_by(
            user_id=current_user.id
        ).order_by(
            GameResult.played_at.desc(),
            GameResult.id.desc()
        ).all()

        total_games = len(games)
        highest_score = max(
            (game.score for game in games), default=0
        )
        average_accuracy = round(
            sum(game.score / game.total * 100 for game in games)
            / total_games, 1
        ) if total_games else 0

        return render_template(
            "dashboard.html",
            games=games,
            total_games=total_games,
            highest_score=highest_score,
            average_accuracy=average_accuracy
        )


    @app.route("/game")
    @login_required
    def game():
        if session.get("quiz_user") != current_user.id or not session.get("quiz_token"):
            session["quiz_token"] = secrets.token_hex(24)
            session["quiz_user"] = current_user.id

        return render_template(
            "game.html",
            questions=get_questions(),
            quiz_token=session["quiz_token"]
        )

    @app.post("/game")
    @login_required
    def submit_game():
        token = request.form.get("quiz_token")

        existing = GameResult.query.filter_by(
            quiz_token=token,
            user_id=current_user.id
        ).first()

        if existing:
            return redirect(url_for("results", result_id=existing.id))

        if (
            not token
            or token != session.get("quiz_token")
            or session.get("quiz_user") != current_user.id
        ):
            abort(400)

        try:
            answers = [
                int(request.form.get(f"q{q['id']}", ""))
                for q in QUESTIONS
            ]
            score = calculate_score(answers)
        except (ValueError, TypeError):
            flash("Please answer all 10 questions correctly formatted.")
            return redirect(url_for("game"))

        result = GameResult(
            user_id=current_user.id,
            score=score,
            total=len(QUESTIONS),
            quiz_token=token
        )

        db.session.add(result)

        try:
            db.session.commit()
        except IntegrityError:
            db.session.rollback()
            existing = GameResult.query.filter_by(
                quiz_token=token,
                user_id=current_user.id
            ).first()
            if existing:
                return redirect(url_for("results", result_id=existing.id))
            raise

        session.pop("quiz_token", None)
        session.pop("quiz_user", None)

        return redirect(url_for("results", result_id=result.id))

    @app.route("/results/<int:result_id>")
    @login_required
    def results(result_id):
        result = GameResult.query.filter_by(
            id=result_id,
            user_id=current_user.id
        ).first_or_404()

        return render_template(
            "results.html",
            result=result,
            questions=QUESTIONS
        )


    @app.route("/settings", methods=["GET", "POST"])
    @login_required
    def settings():
        profile = ProfileForm(
            prefix="profile",
            display_name=current_user.display_name
        )
        password = PasswordForm(prefix="password")

        if profile.submit.data and profile.validate_on_submit():
            current_user.display_name = profile.display_name.data.strip()
            db.session.commit()
            flash("Profile updated successfully.")
            return redirect(url_for("settings"))

        if password.submit.data and password.validate_on_submit():
            if not current_user.check_password(
                password.current_password.data
            ):
                flash("Current password is incorrect.")
            else:
                user = current_user._get_current_object()
                user.set_password(password.new_password.data)
                db.session.commit()
                logout_user()
                login_user(user)
                flash("Password changed successfully.")
                return redirect(url_for("settings"))

        return render_template(
            "settings.html",
            profile=profile,
            password=password
        )

    with app.app_context():
        db.create_all()

    return app


if __name__ == "__main__":
    create_app().run(port=5001)

import os
import secrets
from flask import Flask, render_template, redirect, url_for, flash
from flask_login import (
    LoginManager, login_user, logout_user,
    login_required, current_user
)
from flask_wtf.csrf import CSRFProtect
from sqlalchemy.exc import IntegrityError
from models import db, User, GameResult, InteractiveResult
from flask import jsonify
from flask_wtf.csrf import generate_csrf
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


    @app.route("/experience/<path:filename>")
    @login_required
    def interactive_website(filename):
        from flask import send_from_directory
        return send_from_directory(
            os.path.join(app.root_path, "docs"),
            filename
        )

    @app.get("/api/music-preview")
    @login_required
    def music_preview():
        from urllib.parse import urlsplit
        from urllib.request import Request, build_opener, HTTPRedirectHandler
        from flask import Response
        class NoRedirect(HTTPRedirectHandler):
            def redirect_request(self, *args, **kwargs):
                return None
        url = request.args.get("url", "")
        try:
            parsed = urlsplit(url)
            host = parsed.hostname or ""
            if (parsed.scheme != "https" or not host.endswith(".itunes.apple.com")
                    or not host.startswith("audio-") or parsed.username or parsed.password
                    or parsed.port not in (None, 443)):
                abort(400)
            with build_opener(NoRedirect()).open(Request(url, headers={"User-Agent": "BeatCheck/1.0"}), timeout=8) as upstream:
                kind = upstream.headers.get_content_type()
                if not (kind.startswith("audio/") or kind in ("video/mp4", "application/octet-stream")):
                    abort(502)
                data = upstream.read(4_000_001)
                if len(data) > 4_000_000:
                    abort(502)
        except (OSError, ValueError):
            abort(502)
        return Response(data, mimetype=kind, headers={"Cache-Control": "private, no-store"})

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

        return render_template("login.html", form=form, demo_enabled=os.environ.get("BEATCHECK_DEMO") == "1")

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

        interactive = InteractiveResult.query.filter_by(user_id=current_user.id).all()
        return render_template(
            "dashboard.html",
            interactive=interactive,
            arcade_points=sum(r.points for r in interactive),
            games=games,
            total_games=total_games,
            highest_score=highest_score,
            average_accuracy=average_accuracy
        )


    @app.get("/api/player")
    @login_required
    def player_session():
        return jsonify(csrf=generate_csrf())

    @app.post("/api/round")
    @login_required
    def save_round():
        d = request.get_json(silent=True)
        if not isinstance(d, dict):
            abort(400)
        mode, rid = d.get("mode"), d.get("round_id")
        score, total, points, streak = (d.get(k) for k in ("score", "total", "points", "streak"))
        if (mode not in ("classic", "arcade") or not isinstance(rid, str)
            or not 1 <= len(rid) <= 64 or any(type(v) is not int for v in (score,total,points,streak))
            or not 0 <= streak <= score <= total <= 10 or total < 1
            or not 0 <= points <= 750 * score or (mode == "classic" and points != 0)):
            abort(400)
        if not InteractiveResult.query.filter_by(user_id=current_user.id, round_id=rid).first():
            db.session.add(InteractiveResult(user_id=current_user.id, round_id=rid, mode=mode,
                score=score, total=total, points=points, streak=streak))
            try:
                db.session.commit()
            except IntegrityError:
                db.session.rollback()
        return jsonify(saved=True)

    @app.get("/player")
    @login_required
    def player():
        rounds = InteractiveResult.query.filter_by(user_id=current_user.id).order_by(InteractiveResult.id.desc()).all()
        old = GameResult.query.filter_by(user_id=current_user.id).order_by(GameResult.id.desc()).all()
        arcade = [r for r in rounds if r.mode == "arcade"]
        total = sum(r.total for r in rounds + old)
        return render_template("player.html", rounds=rounds, old=old,
            count=len(rounds)+len(old), points=sum(r.points for r in arcade),
            best=max((r.points for r in arcade), default=0),
            streak=max((r.streak for r in rounds), default=0),
            accuracy=round(100*sum(r.score for r in rounds+old)/total) if total else 0)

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

        if os.environ.get("BEATCHECK_DEMO") == "1":
            demo = User.query.filter_by(username="demo").first()

            if demo is None:
                demo = User(
                    username="demo",
                    display_name="Demo Player"
                )
                demo.set_password("BeatCheck2026!")
                db.session.add(demo)
                db.session.commit()
            # Idempotent, explicitly labelled sample history for local demo only.
            for i, (mode, score, points, streak) in enumerate([("classic", 7, 0, 4), ("arcade", 6, 1850, 3), ("classic", 9, 0, 6), ("arcade", 8, 3400, 5), ("arcade", 7, 2600, 4)]):
                rid = f"demo-sample-{i}"
                if not InteractiveResult.query.filter_by(user_id=demo.id, round_id=rid).first():
                    db.session.add(InteractiveResult(user_id=demo.id, round_id=rid, mode=mode, score=score, total=10, points=points, streak=streak))
            db.session.commit()

    return app


if __name__ == "__main__":
    create_app().run(port=5001)

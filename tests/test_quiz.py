import pytest
from app import create_app
from models import GameResult
from game import QUESTIONS


@pytest.fixture
def app():
    return create_app({
        "TESTING": True,
        "SECRET_KEY": "test-secret",
        "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        "WTF_CSRF_ENABLED": False
    })


@pytest.fixture
def client(app):
    return app.test_client()


def create_account(client, username="riya"):
    client.post("/register", data={
        "username": username,
        "display_name": username,
        "password": "BeatCheck123!",
        "confirm": "BeatCheck123!"
    })
    client.post("/login", data={
        "username": username,
        "password": "BeatCheck123!"
    })


def quiz_answers(client):
    client.get("/game")
    with client.session_transaction() as session:
        token = session["quiz_token"]

    return {
        "quiz_token": token,
        **{
            f"q{q['id']}": str(q["answer"])
            for q in QUESTIONS
        }
    }


def test_game_requires_login(client):
    assert client.get("/game").status_code == 302


def test_game_loads(client):
    create_account(client)
    response = client.get("/game")
    assert response.status_code == 200
    assert b"Submit answers" in response.data


def test_perfect_score(client, app):
    create_account(client)
    response = client.post(
        "/game",
        data=quiz_answers(client),
        follow_redirects=True
    )
    assert b"100% accuracy" in response.data

    with app.app_context():
        assert GameResult.query.one().score == 10


def test_duplicate_submission(client, app):
    create_account(client)
    data = quiz_answers(client)
    client.post("/game", data=data)
    client.post("/game", data=data)

    with app.app_context():
        assert GameResult.query.count() == 1


def test_incomplete_answers(client, app):
    create_account(client)
    data = quiz_answers(client)
    del data["q1"]
    client.post("/game", data=data)

    with app.app_context():
        assert GameResult.query.count() == 0


def test_invalid_answer(client, app):
    create_account(client)
    data = quiz_answers(client)
    data["q1"] = "99"
    client.post("/game", data=data)

    with app.app_context():
        assert GameResult.query.count() == 0


def test_invalid_token(client, app):
    create_account(client)
    data = quiz_answers(client)
    data["quiz_token"] = "invalid"
    response = client.post("/game", data=data)
    assert response.status_code == 400

    with app.app_context():
        assert GameResult.query.count() == 0


def test_replay(client, app):
    create_account(client)
    client.post("/game", data=quiz_answers(client))
    client.post("/game", data=quiz_answers(client))

    with app.app_context():
        assert GameResult.query.count() == 2


def test_private_results(client, app):
    create_account(client)
    client.post("/game", data=quiz_answers(client))

    with app.app_context():
        result_id = GameResult.query.one().id

    client.post("/logout")
    create_account(client, "another_user")

    response = client.get(f"/results/{result_id}")
    assert response.status_code == 404

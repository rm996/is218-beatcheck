import pytest
from app import create_app
from models import User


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


def register(client):
    return client.post("/register", data={
        "username": "riya",
        "display_name": "Riya",
        "password": "BeatCheck123!",
        "confirm": "BeatCheck123!"
    }, follow_redirects=True)


def login(client, password="BeatCheck123!"):
    return client.post("/login", data={
        "username": "riya",
        "password": password
    }, follow_redirects=True)


def test_registration(client, app):
    register(client)
    with app.app_context():
        user = User.query.filter_by(username="riya").first()
        assert user is not None
        assert user.display_name == "Riya"


def test_password_is_hashed(client, app):
    register(client)
    with app.app_context():
        user = User.query.filter_by(username="riya").first()
        assert user.password_hash != "BeatCheck123!"
        assert user.check_password("BeatCheck123!")


def test_duplicate_username(client, app):
    register(client)
    register(client)
    with app.app_context():
        assert User.query.count() == 1


def test_successful_login(client):
    register(client)
    response = login(client)
    assert b"Hey, Riya" in response.data


def test_incorrect_password(client):
    register(client)
    response = login(client, "wrongpassword")
    assert b"Invalid username or password" in response.data


def test_dashboard_requires_login(client):
    response = client.get("/dashboard")
    assert response.status_code == 302
    assert "/login" in response.headers["Location"]


def test_logout(client):
    register(client)
    login(client)
    client.post("/logout")
    response = client.get("/dashboard")
    assert response.status_code == 302


def test_password_confirmation(client, app):
    client.post("/register", data={
        "username": "riya",
        "display_name": "Riya",
        "password": "BeatCheck123!",
        "confirm": "differentpassword"
    })
    with app.app_context():
        assert User.query.count() == 0


def test_csrf_protection(app):
    app.config["WTF_CSRF_ENABLED"] = True
    client = app.test_client()
    response = client.post("/register", data={})
    assert response.status_code == 400

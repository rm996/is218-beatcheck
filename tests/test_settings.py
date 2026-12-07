from test_quiz import app, client, create_account
from models import User


def test_settings_requires_login(client):
    assert client.get("/settings").status_code == 302


def test_update_display_name(client, app):
    create_account(client)

    client.post("/settings", data={
        "profile-display_name": "New Name",
        "profile-submit": "Save profile"
    })

    with app.app_context():
        assert User.query.one().display_name == "New Name"


def test_wrong_current_password(client, app):
    create_account(client)

    response = client.post("/settings", data={
        "password-current_password": "wrongpassword",
        "password-new_password": "NewPassword123!",
        "password-confirm_password": "NewPassword123!",
        "password-submit": "Change password"
    }, follow_redirects=True)

    assert b"Current password is incorrect" in response.data

    with app.app_context():
        assert User.query.one().check_password("BeatCheck123!")


def test_change_password(client, app):
    create_account(client)

    client.post("/settings", data={
        "password-current_password": "BeatCheck123!",
        "password-new_password": "NewPassword123!",
        "password-confirm_password": "NewPassword123!",
        "password-submit": "Change password"
    })

    with app.app_context():
        user = User.query.one()
        assert user.check_password("NewPassword123!")
        assert not user.check_password("BeatCheck123!")

    assert client.get("/dashboard").status_code == 200


def test_old_session_invalidated(client, app):
    create_account(client)

    other = app.test_client()

    other.post("/login", data={
        "username": "riya",
        "password": "BeatCheck123!"
    })

    assert other.get("/dashboard").status_code == 200

    client.post("/settings", data={
        "password-current_password": "BeatCheck123!",
        "password-new_password": "NewPassword123!",
        "password-confirm_password": "NewPassword123!",
        "password-submit": "Change password"
    })

    assert other.get("/dashboard").status_code == 302

import pytest
from threading import Thread
from werkzeug.serving import make_server
from app import create_app
from game import QUESTIONS


@pytest.fixture
def live_url(tmp_path):
    app = create_app({
        "TESTING": True,
        "SECRET_KEY": "browser-test-secret",
        "SQLALCHEMY_DATABASE_URI":
            f"sqlite:///{tmp_path / 'browser.db'}"
    })

    server = make_server("127.0.0.1", 0, app)
    thread = Thread(
        target=server.serve_forever,
        daemon=True
    )
    thread.start()

    yield f"http://127.0.0.1:{server.server_port}"

    server.shutdown()
    thread.join()
    server.server_close()


def test_complete_player_journey(page, live_url):
    page.goto(live_url + "/register")

    page.locator("#username").fill("browser_user")
    page.locator("#display_name").fill("Music Fan")
    page.locator("#password").fill("BeatCheck123!")
    page.locator("#confirm").fill("BeatCheck123!")
    page.locator("#submit").click()

    page.wait_for_url("**/login")

    page.locator("#username").fill("browser_user")
    page.locator("#password").fill("BeatCheck123!")
    page.locator("#submit").click()

    page.wait_for_url("**/dashboard")

    page.get_by_text("No games played yet").wait_for()
    page.get_by_role("link", name="Play BeatCheck").click()

    for question in QUESTIONS:
        page.locator(
            f'input[name="q{question["id"]}"]'
            f'[value="{question["answer"]}"]'
        ).check()

    page.get_by_role("button", name="Submit answers").click()

    page.wait_for_url("**/results/*")
    page.get_by_text("100% accuracy").wait_for()

    page.reload()
    page.get_by_text("100% accuracy").wait_for()

    page.locator('a[href="/dashboard"]').last.click()

    page.get_by_text("View results").wait_for()
    assert page.locator(".history-row").count() == 1

    page.get_by_role("link", name="Account settings").click()
    page.locator("#profile-display_name").fill("BeatCheck Fan")
    page.locator("#profile-submit").click()

    page.goto(live_url + "/dashboard")
    page.get_by_text("Hey, BeatCheck Fan.").wait_for()

    page.locator('form[action="/logout"]').evaluate(
        "(form) => form.requestSubmit()"
    )

    page.wait_for_url(live_url + "/")
    page.goto(live_url + "/dashboard")
    page.wait_for_url("**/login**")

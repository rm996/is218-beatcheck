from test_quiz import app, client, create_account, quiz_answers
from game import QUESTIONS


def test_empty_dashboard(client):
    create_account(client)
    response = client.get("/dashboard")
    assert b"No games played yet" in response.data


def test_dashboard_statistics(client):
    create_account(client)

    client.post("/game", data=quiz_answers(client))

    data = quiz_answers(client)

    for q in QUESTIONS:
        data[f"q{q['id']}"] = str((q["answer"] + 1) % 4)

    client.post("/game", data=data)

    response = client.get("/dashboard")

    assert b"10/10" in response.data
    assert b"50.0%" in response.data
    assert response.data.count(b"View results") == 2
    assert b"<h2>2</h2>" in response.data


def test_dashboard_account_isolation(client):
    create_account(client)
    client.post("/game", data=quiz_answers(client))

    client.post("/logout")
    create_account(client, "second_user")

    response = client.get("/dashboard")
    assert b"No games played yet" in response.data
    assert b"View results" not in response.data

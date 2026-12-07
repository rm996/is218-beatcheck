# BeatCheck

BeatCheck is a music trivia web application that allows
players to test their music knowledge, track their scores
and manage their personal accounts.

## Features

- Ten music trivia questions
- Four choices per question
- Secure registration and login
- Server-side scoring
- Results and correct-answer review
- Replay functionality
- Personal dashboard
- Highest score and average accuracy
- Saved game history
- Account settings
- Password changes and session security

## Technologies

- Python
- Flask
- SQLite
- SQLAlchemy
- Flask-Login
- Flask-WTF
- HTML and CSS
- Pytest
- Playwright
- Docker

## Run locally

Clone the repository:

    git clone https://github.com/rm996/is218-beatcheck.git
    cd is218-beatcheck

Create a virtual environment:

    python3 -m venv .venv
    source .venv/bin/activate

Install dependencies:

    python3 -m pip install -r requirements.txt

Start the application:

    python3 app.py

Open http://127.0.0.1:5001/

## Testing

Install the browser:

    python3 -m playwright install chromium

Run the tests:

    python3 -m pytest -q

Latest verified result: 37 tests passed.

See [CHECKS.md](CHECKS.md) for testing evidence.

## Docker

With Docker installed:

    docker build -t beatcheck .
    docker run --rm -p 5001:5001 -v beatcheck-data:/app/instance beatcheck

Open http://localhost:5001/

Docker configuration is provided but container startup
has not yet been verified.

## Project documentation

- [Project specification](SPEC.md)
- [Testing evidence](CHECKS.md)
- [Project website](https://rm996.github.io/is218-beatcheck/)
- [GitHub issues](https://github.com/rm996/is218-beatcheck/issues)
- [Pull requests](https://github.com/rm996/is218-beatcheck/pulls)

## Author

Riya Menon

IS218 — Creative Project

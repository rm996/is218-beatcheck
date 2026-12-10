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

## Interactive Online Game
cat >> README.md <<'EOF'

## Interactive Online Games

- Classic BeatCheck: 10 randomized music questions, unlimited time, accuracy scoring and personal best.
- Arcade: 15-second countdown, three lives, speed bonuses, combo multipliers, levels and competitive ranks.
- Both modes request music questions from Open Trivia Database and shuffle answer choices.
- A 40-question offline bank provides a fallback when the API is unavailable.
- Browser high scores use localStorage.

Online questions are provided by Open Trivia Database under CC BY-SA 4.0.

### Live Website

https://rm996.github.io/is218-beatcheck/

The published browser games are separate from the Flask application, which provides authentication, SQLite persistence and private dashboards.

## Live Project — BeatCheck Techno Music

- [Live website](https://rm996.github.io/is218-beatcheck/)
- [Design exploration](https://rm996.github.io/is218-beatcheck/design.html)
- [Technical research](https://rm996.github.io/is218-beatcheck/research.html)
- [Portfolio case study](https://rm996.github.io/is218-portfolio/projects/beatcheck.html)
- [Developer portfolio](https://rm996.github.io/is218-portfolio/)

### Latest Features

- Interactive neon Techno interface
- Animated homepage and generative visuals
- Reverse audio challenges
- Accelerated music playback
- One-second listening challenges
- Artist and album recognition
- Classic and competitive Arcade modes
- Player statistics, streaks and score history

### Demo Access

Username: demo
Password: BeatCheck2026!

The GitHub Pages demo uses browser-local score storage.
The full Flask application supports database-backed accounts,
authentication and persistent results.

External music previews require internet access.
Live reverse audio playback remains to be verified.

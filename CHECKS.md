# BeatCheck Testing Evidence

## December 7, 2026

### Automated testing

Command: python3 -m pytest -q

Result: 37 passed in 10.54 seconds.

### Verified functionality

- Music trivia questions and scoring
- Registration and login
- Password hashing
- Protected account pages
- Server-side answer validation
- Duplicate submission prevention
- Saved game results
- Replay functionality
- Dashboard statistics
- Private game history
- Account isolation
- Display name editing
- Password changes
- Old session invalidation
- CSRF protection

### End-to-end browser testing

The automated Chromium test successfully completed:

1. Account registration
2. Login
3. Dashboard access
4. Completing a music quiz
5. Viewing and refreshing results
6. Checking saved game history
7. Updating the display name
8. Logging out
9. Verifying protected page access

### Manual testing

The application was also tested through a local browser.
Registration, login, quiz submission and results loaded
successfully.

### Environment

- Python 3.12
- Flask
- SQLite
- Pytest
- Playwright 1.48.0
- Chromium
- macOS

### Known limitations

Dockerfile and .dockerignore have been created.
Docker execution could not be verified because Docker
is not installed on the development computer.

The application uses a fixed set of ten questions.
The results page displays correct answers but does not
retain each individual answer selection.

## December 7, 2026 — BC-011

Command: python3 -m pytest -q

Result: 37 passed in 15.18 seconds.

Added randomized question loading, offline fallback and competitive Arcade gameplay.

The existing Flask regression suite passed. Live API availability, Arcade-specific behavior and final deployment require separate verification.

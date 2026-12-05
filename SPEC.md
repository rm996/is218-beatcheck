# BeatCheck - Project Specification

## Project Overview
BeatCheck is a music trivia web application where
users can test their music knowledge, save scores
and track their performance over time.

## Target Audience
College students, music enthusiasts and casual gamers.

## Game Rules
- Each quiz contains 10 questions.
- Each question has four possible answers.
- Correct answers earn one point.
- Incorrect answers earn zero points.
- Maximum score is 10.
- Users can review results and replay.
- Scores are calculated on the server.
- Duplicate submissions are prevented.

## User Accounts
- Register, sign in and sign out.
- Securely hashed passwords.
- Protected private pages.
- Display name editing.
- Password changes using the current password.
- Invalidate old sessions after password changes.

## Private Dashboard
- Total games played.
- Highest score.
- Average score.
- Overall accuracy.
- Recent game history.
- Empty state for new users.

## Data Persistence
SQLite stores user accounts and quiz results.
Results remain saved after refreshing or signing out.
Users can only access their own private results.

## Technology Stack
- Python and Flask
- Flask-Login
- Flask-WTF
- SQLAlchemy and SQLite
- HTML, CSS and JavaScript
- Pytest and Playwright
- Docker

## Design Alternatives

### Concept A - Minimalist Music Interface
Black background, green accents, rounded buttons
and simple navigation inspired by Spotify.

### Concept B - Music Arcade
Purple background, colorful genre cards and
a playful gaming interface.

### Selected Design
Concept A was selected because it offers clearer
navigation and a simpler user experience.

## Design Pattern Experiment
Compare direct scoring logic with the Strategy
design pattern to evaluate readability,
maintainability and testability.

## Security Requirements
- Password hashing.
- CSRF protection.
- Server-side input validation.
- Authentication and authorization.
- Account isolation.
- Duplicate-result prevention.

## Acceptance Criteria
- Users can create accounts and sign in.
- Users can complete and replay quizzes.
- Scores are calculated correctly.
- Results persist across sessions.
- Private account information is protected.
- Users can change display names and passwords.
- Automated tests verify the complete user journey.

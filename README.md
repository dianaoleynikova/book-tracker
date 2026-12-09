Book Tracker

Book Tracker is a web application for managing a personal book collection and tracking reading progress.

Project Goals

- Organize books in a personal library.
- Track reading status.
- Rate books and write reviews.
- View reading progress.

Project Status

Initial project setup and architecture design.

Documentation

- spec.md — project requirements and acceptance criteria.
- standards/ — engineering standards.
- adr/ — architecture decision records.

Getting Started

Setup and run instructions will be added as the application is implemented.

## Task 1

Run `npm install`, `npm run format`, `make check`, `npm start`.
Authentication endpoints: POST /auth/register, POST /auth/login, GET /auth/me, POST /auth/logout. Use Authorization: Bearer TOKEN for me/logout.
Existing book prototype: GET /books, GET /books/first, POST /books. Books remain shared demo data, not private user libraries; per-user persistence belongs to task 2. Ratings and reviews are future scope, not v1.

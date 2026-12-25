# Architecture

## Components

- `frontend/` contains static HTML, CSS, and browser JavaScript.
- `backend/` contains the Node.js HTTP API, PostgreSQL queries, and tests. In production it serves the frontend from the same origin.
- PostgreSQL stores complaints and hashed browser vote tokens.

## Complaint and status flow

The public complaint form submits validated JSON. The API stores the complaint with status `Submitted` and returns its generated ID. Public status lookup returns only the complaint ID and current status. An administrator signs in with server-configured credentials, reviews the complaint queue, and changes a complaint to a supported status.

Complaint details, including optional name and location, are accessible to authenticated administrators and stored in PostgreSQL. Anonymous submissions omit the submitted name; the description and location could still identify a person.

## Administrator session

The API compares login credentials against environment variables and issues a signed, eight-hour HTTP-only cookie. `SESSION_SECRET` must be a private random value of at least 32 characters. Production cookies are secure and same-site strict.

## Voting

The server creates a random HTTP-only browser token and stores only its SHA-256 hash in PostgreSQL. A unique constraint enforces one vote for each token. This deters repeat voting in a browser but does not verify a real person's identity; clearing cookies can bypass the limit.

## Boundaries

Complaint inputs are validated and limited to 16 KiB. CORS allows only exact configured origins, but CORS is not authentication. Use HTTPS in production and protect database and administrator credentials. The complaint draft is a local text template. There is no AI service, evidence upload, or citizen account system.

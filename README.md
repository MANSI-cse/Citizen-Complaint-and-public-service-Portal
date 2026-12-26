# Citizen Complaint & Public Service Portal

A civic complaint portal with a static browser interface and a Node.js API backed by PostgreSQL. Citizens can submit and track complaints, administrators can review complaints and update their status, and each browser can cast one community vote.

The complaint-writing button creates a local text template; it does not use AI. Evidence uploads and citizen accounts are not implemented. Do not submit sensitive personal information.

## Features

- Rural and urban complaint categories, optional anonymous submissions, and status tracking.
- Administrator login and a private complaint queue with status updates.
- PostgreSQL storage for complaints and votes.
- One vote per browser cookie; clearing browser cookies can allow another vote.
- Browser voice recognition and optional geolocation when supported.
- Responsive static frontend; the API serves it on the same origin in production.

## Screenshot

![Citizen Complaint & Public Service Portal](Images/Screenshot%20(62).png)

## Project layout

```text
frontend/       Static HTML, CSS, and browser JavaScript
backend/        Node.js API and tests
Documentation/  API, architecture, security, and deployment guides
Images/         Screenshots and image assets
compose.yaml    Local PostgreSQL service
render.yaml     Render web service and managed PostgreSQL blueprint
```

## Requirements

- Node.js 22.9 or newer.
- Docker Compose for the local PostgreSQL service, or another PostgreSQL database.
- Python 3 for serving the frontend separately during local development.

## Run locally

1. Configure local environment variables:

   ```bash
   cp .env.example .env
   ```

   Replace the example database password, administrator password, and session secret. Keep `.env` private.

2. Start PostgreSQL and install the API dependencies:

   ```bash
   docker compose up -d db
   npm --prefix backend ci
   ```

3. Start the API from the repository root:

   ```bash
   npm --prefix backend start
   ```

   It listens at `http://127.0.0.1:3000`.

4. In a second terminal, serve the frontend:

   ```bash
   cd frontend
   python3 -m http.server 5500
   ```

   Open <http://localhost:5500>. The local frontend config points to the API on port 3000. When served by the backend, the frontend uses the same-origin API automatically.

5. Run the backend tests:

   ```bash
   npm --prefix backend test
   ```

## Administrator

Set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and a random `SESSION_SECRET` of at least 32 characters in the API environment. Sign in from the **Admin** page. There is no public administrator registration or hard-coded default account. Admin sessions expire after eight hours and use HTTP-only cookies.

## Deploy to Render

The [`render.yaml`](render.yaml) blueprint provisions the API/web app and a managed PostgreSQL database. Connect this repository in Render and create a Blueprint Instance from the file. Supply `ADMIN_USERNAME` and `ADMIN_PASSWORD` as private values when prompted; Render generates `SESSION_SECRET`. The blueprint uses a paid Render PostgreSQL plan; review its pricing before provisioning. `DATABASE_URL` is connected to the managed database, and the web service serves the frontend and API from one HTTPS origin.

See [deployment and operations](Documentation/DEPLOYMENT.md), [API reference](Documentation/API.md), and [security notes](Documentation/SECURITY.md).

## License

Released under the [MIT License](LICENSE).

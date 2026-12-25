# Render deployment

The repository includes a [`render.yaml`](../render.yaml) Blueprint for a single Node.js web service and a managed PostgreSQL database. The web service serves both the static frontend and API from one HTTPS origin.

## Deploy

1. Push this repository to GitHub.
2. In Render, create a **Blueprint Instance** from this GitHub repository and select `render.yaml`.
3. Before provisioning, review the cost of the `0.1c-256mb` PostgreSQL plan. The web service uses Render's free plan; the database is paid to avoid short-lived free-database storage.
4. Enter private values for `ADMIN_USERNAME` and `ADMIN_PASSWORD`. Use a unique long password and never commit either value. The Blueprint asks Render to generate a private random `SESSION_SECRET`.
5. Create the Blueprint. Render supplies the database connection string and external HTTPS URL. The app automatically permits its Render origin and enables secure cookies in production.
6. Wait for the web service health check at `/healthz` to pass, then open the service's `onrender.com` URL and sign in from **Admin**.

For subsequent deployments, Render rebuilds the service from the connected branch. Keep an eye on database backups, service logs, PostgreSQL storage, and credential rotation. The Blueprint's database and service names must remain unique in your Render account.

## Local development

Copy `.env.example` to `.env` and replace its example secrets, then run `docker compose up -d db`. The API reads the root `.env` file when started with `npm --prefix backend start`. `ALLOWED_ORIGIN` is only for the separate local frontend; Render derives the allowed origin from its service URL.

See [security notes](SECURITY.md) before using real complaint data.

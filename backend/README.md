# Backend

The Node.js API uses PostgreSQL for complaint and vote records. It also serves the static frontend for same-origin production deployment.

From the repository root, configure `.env`, start the local database with `docker compose up -d db`, install dependencies using `npm --prefix backend ci`, and start the API using `npm --prefix backend start`. See the root [README](../README.md) for complete local setup.

Run tests with:

```bash
npm --prefix backend test
```

Required configuration: `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and a `SESSION_SECRET` of at least 32 characters. See [the API reference](../Documentation/API.md) and [security notes](../Documentation/SECURITY.md).

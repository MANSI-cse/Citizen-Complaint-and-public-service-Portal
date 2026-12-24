# Backend API

This folder contains the project's Node.js HTTP API and its automated tests. The API uses Node.js built-in modules; it has no runtime package dependencies.

## Requirements and setup

- Node.js 20.6 or newer.
- From the repository root, copy `.env.example` to `.env`.
- Start the API from the repository root:

  ```bash
  npm --prefix Citizen-portal-backend start
  ```

The API listens on `127.0.0.1:3000` by default. Configuration is read from the root `.env`; see the root [README](../README.md) for all settings and frontend setup.

## Routes

| Method | Route | Behavior |
|---|---|---|
| `POST` | `/api/complaints` | Validate and save a complaint; return its ID and initial status |
| `GET` | `/api/complaints/{id}` | Return the complaint ID and current status |
| `GET` | `/api/stats` | Return complaint totals and most common category |
| `GET` | `/api/votes` | Read the shared sample vote count |
| `POST` | `/api/votes` | Increment the shared sample vote count |

Full request fields, response examples, and error codes are in [the API reference](../Documentation/API.md).

## Test

From the repository root:

```bash
npm --prefix Citizen-portal-backend test
```

Tests use temporary files and ephemeral ports; they do not alter your local complaint data.

## Data and security

The API writes local JSON data to `DATA_FILE`. Complaint details and optional location are plaintext. This prototype has no authentication, administrator workflow, status transitions, evidence upload, database, or rate limiting. Do not expose it publicly or enter real sensitive information. See [security limitations](../Documentation/SECURITY.md).

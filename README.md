# Citizen Complaint & Public Service Portal

A small civic-complaint **demonstration application** with a static HTML/CSS/JavaScript frontend and a dependency-free Node.js HTTP API. Citizens can submit a complaint, receive an ID to check its current status, see basic complaint totals, and increment a shared sample vote counter.

> This repository is a learning prototype, not a production grievance-management service. It has no user accounts, administrator workflow, status updates, durable database, evidence storage, or encryption. See [Security and limitations](Documentation/SECURITY.md) before entering real personal information.

## Features

- Complaint form with rural/urban-specific categories and authority level.
- Optional anonymous submission and optional browser geolocation.
- Browser speech recognition when supported.
- A locally generated complaint-writing template (not an AI service).
- API-backed complaint IDs, status lookup, summary statistics, and a shared vote counter.
- Responsive interface and accessible form feedback.

Evidence uploads are not implemented. Selected files are not accepted or stored.

## Technology

- Frontend: HTML5, CSS, browser JavaScript APIs.
- Backend: Node.js built-in HTTP, filesystem, and crypto modules.
- Persistence: a local JSON file. No database or third-party runtime packages.
- Tests: Node.js built-in test runner.

## Architecture

```text
Browser ── HTTP/JSON ──> Node API ──> local JSON data file
  │                         │
  ├─ Static files            ├─ complaints and status lookup
  ├─ Speech / geolocation    ├─ aggregate statistics
  └─ Complaint form          └─ sample community vote counter
```

## Repository structure

```text
Citizen-portal-Frontend/   Static web application
Citizen-portal-backend/    Node API and automated tests
Citizen-portal-docs/       Older project documentation and its license
Documentation/             Architecture, API, security, and upload guides
Images/                    Screenshots and image assets
How-to-upload.md/           Repository upload notes
.env.example               Local backend settings template
```

There is no separate AI engine or mobile-app project in this repository. The “Draft Complaint” button uses a text template, not an AI model.

## Prerequisites

- Node.js **20.6 or newer** (the backend uses Node's built-in `--env-file` option).
- Python 3 for the simple static frontend server, or another static web server.
- A modern browser. Voice input and location access depend on browser support and permissions.

No `npm install` is needed; the backend has no package dependencies.

## AI engine

There is no AI service or engine to install or run. “Draft Complaint” creates editable text in the browser from the selected area and category.

## Configure and run locally

Run the API and frontend in separate terminals from the repository root.

### 1. Configure the backend

```bash
cp .env.example .env
```

The example values are for local development only. Adjust `PORT`, `HOST`, `ALLOWED_ORIGIN`, and `DATA_FILE` if your setup differs. Do not commit `.env` or the generated complaint data file.

### 2. Start the API

```bash
npm --prefix Citizen-portal-backend start
```

The API listens on `http://127.0.0.1:3000`. Complaint data is created at `Citizen-portal-backend/data.json` when the first complaint or vote is saved.

### 3. Database and data storage

This project does not connect to a database. The API creates a local JSON file at the `DATA_FILE` path on the first write. Set `DATA_FILE` in `.env` to choose another location. The JSON file is plaintext and intended only for local demo data.

### 4. Start the frontend

In another terminal:

```bash
cd Citizen-portal-Frontend
python3 -m http.server 5500
```

Open <http://localhost:5500>. The frontend's API address is configured in [config.js](Citizen-portal-Frontend/config.js). The API allows the configured `ALLOWED_ORIGIN`; for a different frontend origin, update `.env` and restart the API.

### 5. Run backend tests

From the repository root:

```bash
npm --prefix Citizen-portal-backend test
```

The tests use temporary files and an ephemeral local port; they do not alter your complaint data.

## Environment variables

| Variable | Example | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP port for the API |
| `HOST` | `127.0.0.1` | Network interface to bind; keep local for development |
| `ALLOWED_ORIGIN` | `http://localhost:5500` | Exact browser origin allowed by CORS; comma-separated origins are supported |
| `DATA_FILE` | `./data.json` | JSON storage path, relative to the backend process working directory or absolute |

`ALLOWED_ORIGIN` is not an authentication mechanism. Requests without an `Origin` header, such as command-line clients, are permitted; do not expose this demo API publicly.
For local development the API binds to loopback (`127.0.0.1`). Setting `HOST=0.0.0.0` exposes it on network interfaces and is not recommended for this prototype.

## API

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/complaints` | Validate and save a complaint; returns its ID and initial status |
| `GET` | `/api/complaints/{id}` | Return the complaint ID and current status only |
| `GET` | `/api/stats` | Return total, resolved, pending, and most common category |
| `GET` | `/api/votes` | Read the shared sample vote count |
| `POST` | `/api/votes` | Increment the shared sample vote count |

See [API reference](Documentation/API.md) for request fields and examples.
For publishing changes to GitHub, follow the [upload guide](Documentation/UPLOAD.md).

## Screenshots

These are screenshots of the project prototype; displayed values in older screenshots may be sample data.

| Complaint form | Status tracker | Dashboard |
|---|---|---|
| ![Complaint form](Images/Screenshot%20%2861%29.png) | ![Complaint tracker](Images/Screenshot%20%2864%29.png) | ![Dashboard](Images/Screenshot%20%2865%29.png) |

## Troubleshooting

- **Node rejects `--env-file`:** upgrade Node to version 20.6 or newer.
- **Browser says the API is unreachable:** make sure the API is running, and confirm the URL in `Citizen-portal-Frontend/config.js`.
- **CORS error:** set `ALLOWED_ORIGIN` to the exact frontend origin, including scheme and port (for example `http://localhost:5500`), then restart the API.
- **Port is already in use:** choose an unused `PORT` in `.env`, update `API_URL` in the frontend config, and run again.
- **Voice or location does not work:** check browser support and grant the requested permission. Geolocation generally requires HTTPS or localhost.
- **API will not start after editing stored data:** stop and inspect the local JSON file; malformed or structurally invalid data is reported rather than silently replaced.

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md). Use issues for bugs or proposals, and include steps to reproduce and test results with pull requests.

## License

Released under the [MIT License](LICENSE).

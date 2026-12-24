# Architecture

## Components

The project is a small local demo with two independently served parts:

1. `Citizen-portal-Frontend/` contains static HTML, CSS, and browser JavaScript. Python's built-in static server is used in the setup example; no frontend build tool or framework is required.
2. `Citizen-portal-backend/` contains a Node.js HTTP API. The server uses Node built-in modules, binds to loopback by default, and has no third-party runtime dependencies.
3. The backend persists data to a JSON file selected by `DATA_FILE`. It writes updates to a temporary file and renames it into place.

The browser sends JSON requests to the API. The API validates complaint fields and returns an opaque ID plus the initial status. The status route returns only that ID and status. Dashboard values and the sample vote count are also read from the API.

## Complaint record

A complaint record contains:

- Generated ID and creation timestamp.
- Name, or an empty name for anonymous submissions.
- Area type, category, authority level, and description.
- Optional location text.
- Initial status (`Submitted`).

Anonymous submission omits the submitted name only; the description and optional location can still identify a person. The JSON file is plaintext.

## Request boundaries

- The frontend and API are separate HTTP origins in the local setup. `ALLOWED_ORIGIN` permits only configured browser origins; it does not authenticate clients.
- Complaint submissions are limited in size, validated against the category/level options, and bounded by field length.
- Complaint lookup does not return the name, description, or location.
- Requests without an `Origin` header are still accepted for command-line clients. The application is intended for local use, not public deployment.

There is no database transaction layer, user/account service, administrative workflow, upload storage, AI engine, or mobile application in this repository. Those capabilities require separate product and security decisions.

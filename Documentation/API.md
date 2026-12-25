# API reference

The backend serves the API and frontend from one origin in production. Local development permits the configured `ALLOWED_ORIGIN`. JSON API responses use `Cache-Control: no-store`.

## Public routes

### Submit a complaint

`POST /api/complaints`

```json
{
  "name": "Example citizen",
  "anonymous": false,
  "areaType": "Rural",
  "category": "Village Road",
  "level": "District",
  "description": "A section of the village road is damaged.",
  "location": "Optional location details"
}
```

The body must be JSON and no larger than 16 KiB. `anonymous`, `areaType`, `category`, `level`, and a 10–2,000 character description are required. A name is required unless `anonymous` is `true`; names are limited to 100 characters and locations to 200 characters.

Rural categories: `Water Supply`, `Village Road`, `Agriculture`, `Health Center`, `Food Distribution`, `Electricity`, `Sanitation`.

Urban categories: `Traffic`, `Garbage Management`, `Public Transport`, `Hospital`, `Food Safety`, `Electricity`, `Building Infrastructure`.

Levels: `Gram Panchayat`, `District`, `State`, `Central`.

Success (`201`): `{ "id": "...", "status": "Submitted" }`.

### Check complaint status

`GET /api/complaints/{id}` returns only the ID and status, or `404` for an unknown ID.

### Read dashboard statistics

`GET /api/stats` returns complaint totals, resolved and pending counts, and the most common category.

### Vote

- `GET /api/votes` returns `{ "votes": 0, "hasVoted": false }` and sets an HTTP-only browser cookie.
- `POST /api/votes` records at most one vote per browser cookie. A repeated vote returns `409` and the current count.

Clearing browser cookies can create a new voter identity; this is a basic abuse limit, not proof of a person's identity.

## Administrator routes

Configure `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `SESSION_SECRET` on the server. There is no public registration.

- `POST /api/admin/login` with `{"username":"...","password":"..."}` creates an eight-hour HTTP-only session cookie.
- `GET /api/admin/session` reports whether the current browser has a valid session.
- `GET /api/admin/complaints` returns complaint details and is administrator-only.
- `PATCH /api/admin/complaints/{id}/status` accepts `{"status":"Under Review"}`. Supported statuses are `Submitted`, `Under Review`, `In Process`, and `Resolved`.
- `POST /api/admin/logout` clears the session cookie.

## Errors

Errors return `{ "error": "..." }`. Common status codes: `400` invalid request, `401` unauthenticated or invalid login, `403` disallowed browser origin, `404` unknown resource, `405` unsupported method, `409` duplicate vote, `413` oversized body, `415` unsupported content type, and `500` internal error.

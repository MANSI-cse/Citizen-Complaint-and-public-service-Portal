# API reference

The local API defaults to `http://localhost:3000`. It accepts JSON for complaint submissions and returns JSON for every API response. Browser cross-origin requests must originate from a URL listed in `ALLOWED_ORIGIN`.

## Submit a complaint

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

Required values: a boolean `anonymous`, one supported `areaType`, a category valid for that area, a supported `level`, and a description between 10 and 2,000 characters. A name is required unless `anonymous` is `true`. Names are limited to 100 characters and locations to 200 characters. The request body is limited to 16 KiB.

Supported levels: `Gram Panchayat`, `District`, `State`, `Central`.

Rural categories: `Water Supply`, `Village Road`, `Agriculture`, `Health Center`, `Food Distribution`, `Electricity`, `Sanitation`.

Urban categories: `Traffic`, `Garbage Management`, `Public Transport`, `Hospital`, `Food Safety`, `Electricity`, `Building Infrastructure`.

Success response (`201`):

```json
{ "id": "generated-complaint-id", "status": "Submitted" }
```

Keep the returned ID to check status. The lookup response intentionally contains no name, description, or location.

## Check status

`GET /api/complaints/{id}` returns `{ "id": "...", "status": "Submitted" }`, or a `404` error for an unknown ID. This prototype does not provide status updates.

## Read dashboard statistics

`GET /api/stats` returns `total`, `resolved`, `pending`, and `common`. Since the prototype has no administrative status workflow, new complaints remain `Submitted`; `resolved` remains zero unless data is manually changed.

## Community vote counter

- `GET /api/votes` returns `{ "votes": 0 }`.
- `POST /api/votes` increments and returns the shared counter.

The counter is a sample demonstration and has no authentication or abuse prevention.

## Error responses

Errors use a JSON object with an `error` message. Common status codes are `400` for invalid input, `403` for a disallowed browser origin, `404` for an unknown resource, `405` for an unsupported method, `413` for an oversized body, `415` for a non-JSON complaint request, and `500` for storage errors.

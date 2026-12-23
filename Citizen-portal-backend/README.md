# Citizen Portal: Backend

Node.js 18+ API with no dependencies. Run `npm start` (port 3000).

| Method | Path | Purpose |
|---|---|---|
| POST | /api/complaints | Submit a complaint |
| GET | /api/complaints/:id | Check status |
| GET | /api/stats | Dashboard numbers |
| GET, POST | /api/votes | Read or add a vote |

Settings: `PORT`, `ALLOWED_ORIGIN`, `DATA_FILE`.

## Limitations

Data is stored in a JSON file. There is no login, rate limit, admin panel or evidence upload, so use it as a demo only. To change a status, edit `data.json` while the server is stopped.

# Frontend

The frontend is a static HTML, CSS, and JavaScript application. It has no build step or npm dependencies.

## Run locally

1. Follow the repository-root [setup instructions](../README.md) to create `.env` and start the backend.
2. In a second terminal, from the repository root, run:

   ```bash
   cd Citizen-portal-Frontend
   python3 -m http.server 5500
   ```

3. Open <http://localhost:5500>.

The API base URL is configured in [`config.js`](config.js). If you change the API port or address, update `API_URL` there. The backend's `ALLOWED_ORIGIN` must match the frontend's exact browser origin, including its scheme and port.

Voice recognition and geolocation depend on browser support and permissions. Complaint evidence uploads are not implemented.

# Security and privacy

This project is a small civic-complaint portal, not a certified government case-management system. Do not submit real sensitive or emergency information without the required privacy, legal, and operational review.

## Implemented controls

- PostgreSQL parameterized queries and input validation for complaint fields.
- Administrator-only complaint queue and status updates, with environment-configured credentials and signed, expiring HTTP-only session cookies.
- Hashed random voter tokens and a database uniqueness constraint to limit each browser to one vote.
- Request-body size limit, exact-origin CORS checks, no-store API responses, and basic browser security headers.
- Public tracking returns only complaint ID and status.
- Database, password, and session-secret configuration are not embedded in frontend code.

## Limitations and operation

- The browser vote limit is not identity verification; a person can clear cookies or use another browser.
- Complaint names, descriptions, and optional locations are stored in PostgreSQL as application data. Configure a trusted managed database, restrict operator access, backups, retention, and deletion policies appropriately.
- Administrator credentials use one configured account and do not provide multi-user roles, recovery, or an audit trail.
- There is no AI writing service, evidence upload, citizen login, or identity verification.
- The application does not provide end-to-end encryption or a complete abuse-prevention/rate-limiting system.
- Keep production secrets private, use HTTPS, limit database access to the app, monitor service health, and maintain tested backups.

Anonymous submission omits the submitted name only. A complaint's description or location may identify the submitter.

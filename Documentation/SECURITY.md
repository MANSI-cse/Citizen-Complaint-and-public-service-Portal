# Security notes and limitations

This codebase is a local-use demonstration, not a production system for collecting civic complaints.

## What the prototype does

- Binds to loopback (`127.0.0.1`) by default; run it only in a trusted development environment.
- Restricts browser CORS responses to configured exact origins. CORS is not authentication: non-browser clients can call the API.
- Validates complaint field types, allowed categories and levels, string lengths, JSON content type, and request-body size.
- Writes its JSON store via a temporary file and atomic rename, with restrictive permissions for newly created files.
- Returns only the complaint ID and status from the tracking endpoint and uses generic storage errors in HTTP responses.
- Does not include passwords, login, OTP, sessions, JWTs, encryption keys, TLS configuration, or an AI engine.

## Important limitations

- Complaint details and optional location are stored as plaintext in a local JSON file. The file may contain personal information.
- There are no accounts or authorization, no official review/status workflow, no rate limiting, no robust multi-process database coordination, and no evidence upload.
- Complaint IDs act as lookup references, not a complete access-control system. Do not treat this demo as a secure case-management service.
- The default local setup uses HTTP. Do not expose it to the internet or submit real personal/sensitive information.
- The shared vote counter has no per-user controls and can be incremented repeatedly.

Before any real-world deployment, the project needs a threat model and privacy review, authenticated/authorized roles, encrypted transport and storage with managed keys, durable database transactions/backups, abuse controls, operational monitoring, and an administrative workflow. These are substantial design requirements and are intentionally not simulated by this demo.

## Repository history scan

At the time of this audit, a text-pattern scan of the tracked source and available Git refs did not find credential-like strings. This is not a guarantee that every secret type or external copy has been detected. No history rewriting was performed. If a real credential or sensitive personal record is ever found in any branch, tag, fork, or published copy, revoke/rotate the credential and follow the provider's repository-secret cleanup guidance; rewriting history alone does not revoke a credential.

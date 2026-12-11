# Authentication setup

This backend now supports local email/password accounts using SQLite. It does not require Clerk. Coolify deploys the app and stores environment variables; it is not an identity provider.

- Set `NODE_ENV=production` on the backend service so the session cookie is marked Secure.
- Keep `FRONTEND_URL` set to the exact browser origin if the frontend and API are ever served from different origins. For the current same-origin setup, the frontend calls `/api`.
- Optional: set `AUTH_OWNER_EMAIL` to the email address of the trusted account that should inherit pre-authentication flows and groups. Set it before that account registers. Unclaimed legacy rows stay unassigned and are not exposed to newly registered accounts.

Passwords are stored as salted scrypt hashes. The backend stores only a hash of each random session token in SQLite and sends the token in an HttpOnly, SameSite=Lax cookie. Workspace flow/group APIs require sign-in and filter data by owner. The existing read-only flow endpoint remains public for share links.

Account email verification, password reset, social login, and registration rate limiting are not included yet.

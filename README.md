# FeatureFlow

**A feedback board, product roadmap, and changelog in one workspace.**

[![FeatureFlow CI](https://github.com/sahilbhoite01-bot/FeatureFlow/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sahilbhoite01-bot/FeatureFlow/actions/workflows/ci.yml)

[Features](#features) · [Quickstart](#quickstart) · [Tech stack](#tech-stack) · [Development checks](#development-checks)

![FeatureFlow homepage with the interactive feedback inbox showing sample requests, vote counts, and a request detail panel](docs/images/featureflow-preview.jpg)

## Features

| Step | What you can do |
| --- | --- |
| **Collect feedback** | Give customers a public board to submit ideas, vote, and comment. Customers can bookmark requests and subscribe to updates. |
| **Prioritize requests** | Review votes and discussion in the workspace, filter the inbox, and save views for recurring triage. |
| **Share the roadmap** | Show customers which features are planned, in progress, or released. |
| **Publish updates** | Share shipped changes through the workspace changelog and keep subscribers informed. |

Workspace owners can invite teammates, assign roles, and manage access to their workspace.

Open **Help chat** in the bottom-right corner for guidance on submitting feedback, using workspaces, and finding product updates.

To enable OpenAI replies, set `OPENAI_API_KEY` in the root `.env`. With the application images built, run `docker compose up -d --no-deps --wait backend` and then `docker compose restart frontend`. Only the Core API receives the key. Built-in guidance remains available when OpenAI is unavailable or has reached the request limit. The backend defaults to `gpt-5.4-mini` and allows up to 300 OpenAI requests per UTC day per running instance.

## Quickstart

### In your browser

In the GitHub repository, select **Code → Codespaces → Create codespace**. Codespaces builds and starts the Docker Compose stack and generates credentials for its database and sessions. Once the services are ready, use the **Ports** tab to open **FeatureFlow** (3000) or **Mailpit** (8025). Mailpit holds the verification and password reset emails.

To start the stack again from the Codespaces terminal, run `bash .devcontainer/start.sh`.

### On your computer

You’ll need Git and Docker with Compose. Run these commands from PowerShell or a terminal with `git` and `docker` on the path.

```sh
git clone https://github.com/sahilbhoite01-bot/FeatureFlow.git
cd FeatureFlow
```

1. Copy [`.env.example`](.env.example) to `.env` in the repository root. Set `POSTGRES_PASSWORD`, `NOTIFICATIONS_DB_PASSWORD`, and `JWT_SECRET` to three different randomly generated values. Use at least 32 bytes for `JWT_SECRET`. For an existing installation, add `NOTIFICATIONS_DB_PASSWORD` to your current `.env` and keep your PostgreSQL volume and existing credentials.
2. Build and start the stack.

   ```sh
   docker compose up --build -d
   ```

3. Open [FeatureFlow](http://localhost:3000). Try the interactive inbox on the home page with sample data, or select **Create workspace** to start your own.
4. If you create an account, open [Mailpit](http://localhost:8025) and follow the verification link in your email. Sign in to create your workspace.

Use `docker compose logs -f` to watch the startup logs and `docker compose down` to stop the stack. Named volumes keep PostgreSQL and Redis data between runs.

FeatureFlow stores application data in PostgreSQL. Redis runs on the internal Docker network and is available for future features. To open either database from the project folder, use the bundled command-line clients.

```sh
docker compose exec postgres psql -U featureflow -d featureflow
docker compose exec redis redis-cli
```

### Enable Google sign-in

Create a Google OAuth client with the **Web application** type and register `http://localhost:3000/api/auth/google/callback` as an authorized redirect URI for local development. For a deployed site, set `APP_BASE_URL` to the public HTTPS origin, set `SESSION_SECURE_COOKIE=true`, and register the same callback path on that origin. If Google's consent screen is in Testing, add the accounts that will sign in as test users. [Google OpenID Connect setup](https://developers.google.com/identity/openid-connect/openid-connect)

Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in the ignored root `.env` for local development or in the backend's secret settings for a deployment. With Docker Compose, run `docker compose up -d --build` to apply the settings and update the sign-in screens. In Codespaces, register the callback on the forwarded HTTPS URL for port 3000 and run `bash .devcontainer/start.sh` to apply that origin.

Continue with Google accepts Gmail and Google Workspace accounts for personal sign-in. A verified personal FeatureFlow account with the same email can use Google to access its existing feedback and workspaces. If the FeatureFlow email is still unverified, verify it through the existing email flow first.

## Tech stack

| Layer | Technologies |
| --- | --- |
| [Frontend](frontend/) | React, Vite, Tailwind CSS, TanStack Query |
| [Backend](backend/) | Java 21, Spring Boot, Spring Security, Spring Data JPA |
| [Database migrations](backend/src/main/resources/db/) | PostgreSQL 16 with Docker Compose, H2 for local backend development, Flyway migrations |
| [Local stack](compose.yaml) | Docker Compose, Nginx, Mailpit, Redis |

Nginx serves the frontend and sends `/api/notifications` requests to the Notifications service. The Core API handles the other endpoints and validates sessions for both services. Docker Compose runs them as separate Spring Boot processes built from the same backend artifact.

Flyway moves existing notification records into the Notifications schema on startup, preserving IDs, timestamps, and read status. The Core API queues comment, status, release, and account deletion events in PostgreSQL. The Notifications service processes them when it is available. Mailpit captures local verification and password reset emails.

## Development checks

Use Java 21 and Maven for the backend, and Node.js 24.15 or newer within the 24.x series for the frontend.

**Backend**

```sh
cd backend
mvn verify
```

Keep Docker running to include the PostgreSQL migration test. GitHub CI requires that test to run.

**Frontend**

```sh
cd frontend
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The [GitHub Actions workflow](.github/workflows/ci.yml) also validates the Compose configuration and builds both application images.

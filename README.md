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

## Quickstart

You’ll need Git and Docker with Compose. Run these commands from PowerShell or a terminal with `git` and `docker` on the path.

```sh
git clone https://github.com/sahilbhoite01-bot/FeatureFlow.git
cd FeatureFlow
```

1. Copy [`.env.example`](.env.example) to `.env` in the repository root. Set `POSTGRES_PASSWORD` and `JWT_SECRET` to two different randomly generated values. Use at least 32 bytes for `JWT_SECRET`.
2. Build and start the stack.

   ```sh
   docker compose up --build -d
   ```

3. Open [FeatureFlow](http://localhost:3000). Try the interactive inbox on the home page with sample data, or select **Create workspace** to start your own.
4. If you create an account, open [Mailpit](http://localhost:8025) and follow the verification link in your email. Sign in to create your workspace.

Use `docker compose logs -f` to watch the startup logs and `docker compose down` to stop the stack. The PostgreSQL volume keeps local data between runs.

## Tech stack

| Layer | Technologies |
| --- | --- |
| [Frontend](frontend/) | React, Vite, Tailwind CSS, TanStack Query |
| [Backend](backend/) | Java 21, Spring Boot, Spring Security, Spring Data JPA |
| [Database migrations](backend/src/main/resources/db/) | PostgreSQL 16 with Docker Compose, H2 for local backend development, Flyway migrations |
| [Local stack](compose.yaml) | Docker Compose, Nginx, Mailpit |

Nginx serves the frontend and forwards `/api/` requests to Spring Boot. Flyway applies the database migrations on startup, and Mailpit captures local verification and password reset emails.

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

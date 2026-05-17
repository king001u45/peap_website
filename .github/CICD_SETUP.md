# CI/CD setup (PEAP Technologies)

## Pipelines

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| `ci.yml` | Push / PR to `main` | Backend tests (pytest), frontend tests (vitest), lint, Docker build verify, dependency audit |
| `cd.yml` | After CI succeeds on `main` | Publish images to GitHub Container Registry (GHCR) |
| `deploy-production.yml` | Manual only | Deploy a specific commit on the self-hosted server |

Production deploy is **not** automatic. CD delivers artifacts; you choose when to deploy.

## GitHub configuration (required)

### 1. Repository secrets

| Secret | Required | Purpose |
|--------|----------|---------|
| `SONAR_TOKEN` | No (Sonar job skipped if empty) | SonarCloud analysis |
| `VITE_GOOGLE_CLIENT_ID` | No | Baked into frontend image at CD time |

### 2. SonarCloud (optional but recommended)

1. Sign in at [sonarcloud.io](https://sonarcloud.io) with GitHub.
2. Create an organization and import `king001u45/peap_website`.
3. Copy **Organization key** and **Project key** from SonarCloud.
4. Add repository secret: `SONAR_TOKEN` (User → My Account → Security → Generate token).
5. `sonar-project.properties` is already set to `king001u45` / `king001u45_peap_website`.

### 3. GitHub Environments

Create environment **`production`** (Settings → Environments):

- Optional: required reviewers before deploy workflow runs.
- Optional: restrict to `main` branch.

### 4. Self-hosted runner (production server)

Your existing runner must have:

- Docker and Docker Compose
- `backend/.env` with production values (never commit)
- Network access to pull from GitHub / GHCR if you use registry images later

### 5. GHCR package visibility

After the first CD run, set package visibility under **Packages** (private recommended). Grant the repo `packages: write` (already in `cd.yml`).

## Deploying a release

1. Merge to `main` and wait for **CI** then **CD** to finish.
2. Actions → **Deploy Production** → Run workflow.
3. Set **git_ref** to the commit SHA shown in the CD summary (full or 7-char).
4. Confirm migrations if needed.

## Local test run (matches CI)

```bash
docker run -d --name peap-test-pg \
  -e POSTGRES_DB=peap_test -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 postgres:16-alpine

cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
export DJANGO_SETTINGS_MODULE=config.settings.ci
export POSTGRES_HOST=localhost POSTGRES_PASSWORD=postgres SECRET_KEY=local-ci
python manage.py migrate --noinput
pytest --cov=. --cov-fail-under=55
```

### Frontend tests

```bash
cd frontend
npm ci
npm run test:coverage
```

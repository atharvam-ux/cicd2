# Enterprise CI/CD Deployment Automation Platform

An MVP platform that lets department teams register applications, trigger a
simulated Build → Test → Deploy pipeline, and view centralized deployment
history and success/failure metrics — replacing manual, inconsistent deploys
with a single automated workflow.

> **Status:** Functional MVP (~50% of a full production platform). Auth,
> application management, pipeline simulation, deployment logging, and the
> dashboard are fully working end-to-end. See "What's not included yet"
> below for what a full version would add.

---

## 1. Project Overview

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt password hashing |
| Containerization | Docker + Docker Compose |
| CI/CD | Jenkins (Jenkinsfile included) |
| Reverse Proxy | Nginx |

**Core features implemented:**
- User registration & login with hashed passwords and JWT sessions
- Create / view / update / delete applications, scoped per user
- Simulated 3-stage pipeline (build → test → deploy) with randomized
  realistic outcomes, timing, and per-stage status
- Every pipeline run is persisted to MongoDB as a `Deployment` document with
  stage results and a timestamped log trail
- Dashboard with total / successful / failed deployment counts, success
  rate, and recent deployment history
- Fully Dockerized (Mongo, backend, frontend, and an Nginx reverse proxy)
- Jenkinsfile that installs dependencies, builds the frontend, builds Docker
  images, and redeploys via `docker compose`

**What's not included yet (out of scope for this MVP):**
- Real integration with actual CI runners (this simulates the pipeline)
- Role-based access control beyond a `role` field on the user
- Team/department-wide visibility (applications are currently scoped to
  their owner, not shared across a department)
- WebSocket/live-streaming logs (logs are stored and fetched, not streamed)
- Automated test suite

---

## 2. Architecture Diagram

```
                                   ┌───────────────────────────┐
                                   │          Browser           │
                                   └──────────────┬─────────────┘
                                                  │ :8080 (via Nginx)
                                                  ▼
                                   ┌───────────────────────────┐
                                   │      Nginx Reverse Proxy    │
                                   │  routes /api/* -> backend   │
                                   │  routes /*     -> frontend  │
                                   └───────┬───────────────┬─────┘
                                           │               │
                            ┌──────────────▼───┐   ┌───────▼───────────────┐
                            │  Frontend (Nginx) │   │   Backend (Express)    │
                            │  React+Vite build │   │   REST API :5000       │
                            │  static container  │   │   JWT auth, pipeline   │
                            └───────────────────┘   │   simulation           │
                                                     └───────┬───────────────┘
                                                             │ Mongoose
                                                             ▼
                                                     ┌────────────────────┐
                                                     │   MongoDB :27017    │
                                                     │ users / apps /      │
                                                     │ deployments         │
                                                     └────────────────────┘

                              Jenkins (external) --> builds images -->
                              docker compose up -d --build (redeploy)
```

---

## 3. Folder Structure

```
project/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/{User,Application,Deployment}.js
│   │   ├── middleware/auth.js
│   │   ├── routes/{authRoutes,applicationRoutes,deploymentRoutes}.js
│   │   ├── utils/{pipeline.js,seed.js}
│   │   └── server.js
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── context/AuthContext.jsx
│   │   ├── components/{Navbar,ProtectedRoute}.jsx
│   │   ├── pages/{Login,Register,Dashboard,Applications,ApplicationDetail}.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── nginx.frontend.conf
│   ├── Dockerfile
│   └── .env.example
├── nginx/
│   └── nginx.conf
├── docker-compose.yml
├── Jenkinsfile
├── .env.example
└── README.md
```

---

## HOW TO RUN THIS PROJECT ON A NEW DEVICE

### Software to install first
- **Node.js** v18 or newer (v20 recommended) — https://nodejs.org
- **Docker Desktop** (includes Docker Compose) — https://www.docker.com/products/docker-desktop
- **Git** — https://git-scm.com
- (Optional) **MongoDB Community Server** if you want to run Mongo without
  Docker — https://www.mongodb.com/try/download/community

Verify installs:
```bash
node -v
npm -v
docker -v
docker compose version
git --version
```

### Step 1 — Get the project onto your machine
If you received this as a ZIP: extract it anywhere, then open that folder
in VS Code / a terminal.

If pushing it to your own Git repo:
```bash
cd project
git init
git add .
git commit -m "Initial commit: Enterprise CI/CD Deployment Automation Platform"
git remote add origin <your-repo-url>
git push -u origin main
```

To clone it back down on another device:
```bash
git clone <your-repo-url>
cd project
```

### Step 2 — Environment setup

**Backend:**
```bash
cd backend
cp .env.example .env
```
Open `.env` and set a real `JWT_SECRET` (any long random string).

**Frontend:**
```bash
cd ../frontend
cp .env.example .env
```
`VITE_API_URL` already defaults to `http://localhost:5000/api`, correct for
running the backend without Docker.

**Root (only needed for Docker Compose):**
```bash
cd ..
cp .env.example .env
```
Set `JWT_SECRET` here too — this value is passed into the backend container.

---

### Option A — Run everything with Docker (recommended)

From the project root:
```bash
docker compose up -d --build
```

This starts 4 containers: `mongo`, `backend`, `frontend`, and `nginx`.

Seed a demo login (run once, after the backend container is healthy):
```bash
docker compose exec backend npm run seed
```

**Access the app:** http://localhost:8080 (Nginx reverse proxy routes both
the UI and `/api/*` from this single port)

Stop everything:
```bash
docker compose down
```

Stop and wipe the database volume too:
```bash
docker compose down -v
```

---

### Option B — Run without Docker (local Node + local/remote MongoDB)

**1. Start MongoDB** (if installed locally, it usually runs automatically as
a service; otherwise start it manually per your OS instructions). Make sure
`backend/.env` → `MONGO_URI` points at it, e.g.:
```
MONGO_URI=mongodb://localhost:27017/cicd_platform
```

**2. Install and run the backend:**
```bash
cd backend
npm install
npm run seed      # optional: creates the demo login below
npm run dev        # starts on http://localhost:5000
```

**3. Install and run the frontend** (in a new terminal):
```bash
cd frontend
npm install
npm run dev         # starts on http://localhost:5173
```

**Frontend URL:** http://localhost:5173
**Backend API URL:** http://localhost:5000/api

---

### Sample login credentials
After running `npm run seed` (or `docker compose exec backend npm run seed`):
```
Email:    demo@company.com
Password: Demo@1234
```
You can also just register a brand-new account from the app's Register page.

---

### Common errors and fixes

**MongoDB connection refused / ECONNREFUSED**
- Docker: make sure the `mongo` container is running — `docker compose ps`.
  The backend automatically retries the connection every 5 seconds, so it
  will recover once Mongo is up.
- Local: confirm MongoDB is actually running (`mongod` process) and that
  `MONGO_URI` in `backend/.env` matches the correct host/port.

**Docker daemon not running**
- Error looks like `Cannot connect to the Docker daemon`. Open Docker
  Desktop and wait for it to say "Running", then retry the command.

**Port already in use (5000, 5173, 8080, or 27017)**
- Find and stop whatever is using the port, or change the host-side port
  mapping in `docker-compose.yml` (e.g. `"5001:5000"`) or in
  `vite.config.js` / your local run command.
- On macOS/Linux: `lsof -i :5000` then `kill -9 <PID>`.
- On Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`.

**npm install fails / dependency errors**
- Delete `node_modules` and the lock file, then reinstall:
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```
- Confirm your Node version is 18+ (`node -v`).

**CORS errors in the browser console**
- Make sure `backend/.env` → `CORS_ORIGIN` matches the exact URL the
  frontend is served from (`http://localhost:5173` for local dev,
  `http://localhost:8080` when going through the Docker Nginx proxy).
- Restart the backend after changing `.env` — it's only read at startup.

**JWT / "Not authorized" errors after login**
- The token is stored in `localStorage`. If you changed `JWT_SECRET` after
  logging in, old tokens become invalid — log out and log back in.

---

## API Reference (quick summary)

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user (auth required) |
| POST | `/api/applications` | Create an application |
| GET | `/api/applications` | List your applications |
| GET | `/api/applications/:id` | Get one application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |
| POST | `/api/deployments/:applicationId/trigger` | Run the build→test→deploy pipeline |
| GET | `/api/deployments/:applicationId` | List deployments for an application |
| GET | `/api/deployments/history/all` | Recent deployments across all your apps |
| GET | `/api/deployments/stats/dashboard` | Dashboard aggregate stats |

All routes except `/api/auth/register` and `/api/auth/login` require an
`Authorization: Bearer <token>` header.
#   c i c d 2  
 
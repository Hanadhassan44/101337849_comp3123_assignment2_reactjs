# StaffDesk — COMP3123 Assignment 2

**Student number:** 101337849  
**Repository:** `101337849_comp3123_assignment2_reactjs`

StaffDesk is a full-stack employee management application. Registered users can manage their own employee records, search by department or position, and upload profile pictures. It extends the secured Assignment 1 REST API with a React frontend, search, image uploads and Docker Compose deployment.

## Technology and architecture

- Frontend: React, Vite, React Router, Axios, Material UI, Context API.
- Backend: Node.js, Express, Mongoose, Zod, bcryptjs, JSON Web Tokens, Helmet, CORS, express-rate-limit, Multer and Winston.
- Database: MongoDB (`comp3123_assignment2`).
- Deployment: Docker Compose, Nginx and Mongo Express; API testing: Postman.

```text
Browser (React)
    | HTTP REST / Axios / Bearer JWT
    v
Express API ----> MongoDB (private Docker network)
    |----> Uploads volume
    |----> Logs volume
Mongo Express --> MongoDB (administrative viewer only)
```

The browser never connects directly to MongoDB. The backend performs all application database operations. Mongo Express is a separate local administrative service.

## Project structure

```text
101337849_comp3123_assignment2_reactjs/
├── docker-compose.yml
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── index.js
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── package.json / package-lock.json
│   ├── postman/
│   ├── uploads/                  # generated at runtime
│   ├── logs/                     # generated at runtime
│   └── src/
│       ├── database/
│       ├── features/auth/
│       ├── features/employees/
│       ├── middleware/
│       └── shared/
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── .dockerignore
    ├── .env.example
    ├── package.json / package-lock.json
    └── src/
        ├── api/
        ├── components/
        ├── context/
        ├── pages/
        ├── routes/
        ├── App.jsx
        └── index.css
```

## Installation and running

### 1. Clone the repository

Clone the public repository named `101337849_comp3123_assignment2_reactjs` using its GitHub URL, then open the project directory in a terminal.

### 2. Docker Compose (recommended)

Install Docker Desktop or Docker Engine with the Compose plugin. Ensure ports 3000, 5000 and 8081 are free. Stop any local frontend/backend servers using these ports.

Copy the root `.env.example` to `.env`, and `backend/.env.example` to `backend/.env`. Set a private Mongo Express password and a strong JWT secret. For example, generate a JWT secret using Node.js:

```sh
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Paste the generated value into `backend/.env` as `JWT_SECRET`. Do not commit either `.env` file. Compose overrides the backend MongoDB URI, port, environment and CORS origin for container execution. The frontend API URL is supplied at build time.

From the root directory:

```sh
docker compose up --build
```

| Service | Address |
| --- | --- |
| StaffDesk | http://localhost:3000 |
| Backend health | http://localhost:5000/health |
| Mongo Express | http://localhost:8081 |
| MongoDB | `mongo:27017` (internal only) |

Use the Mongo Express credentials configured in the root environment file. MongoDB, uploaded pictures and application logs use named volumes. `docker compose down` stops the services without deleting these volumes. `docker compose down -v` deletes the volumes and their data; use only for an intentional reset.

The frontend is built with Vite and served by Nginx, which falls back to `index.html` for React Router routes. The browser uses the host API URL rather than a Docker service hostname. The backend health check and MongoDB readiness check control service startup. Host-facing ports are bound to loopback for local evaluation.

### 3. Local development without Docker

Use Node.js 22 (a release compatible with the installed Vite version) or newer supported LTS, npm and an available MongoDB instance.

Copy `backend/.env.example` to `backend/.env`, set a working MongoDB connection URI and a strong JWT secret, and set `CORS_ORIGIN=http://localhost:5173`. In one terminal:

```sh
cd backend
npm ci
npm run dev
```

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL=http://localhost:5000/api/v1`. In another terminal:

```sh
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. The local MongoDB instance and the Compose MongoDB instance are separate unless explicitly configured otherwise.

## Configuration

| Variable | Location | Purpose |
| --- | --- | --- |
| `PORT` | Backend | HTTP port (5000) |
| `NODE_ENV` | Backend | Runtime mode (`development` or `production`) |
| `MONGODB_URI` | Backend | MongoDB connection URI; application uses database `comp3123_assignment2` |
| `JWT_SECRET` | Backend | Private JWT signing and verification key; must be set |
| `JWT_EXPIRES_IN` | Backend | Token lifetime (normally `1h`) |
| `LOG_LEVEL` | Backend | Winston logging threshold (normally `info`) |
| `CORS_ORIGIN` | Backend | Allowed frontend origin; local 5173, Compose 3000 |
| `VITE_API_URL` | Frontend/build argument | Public API base URL; never put secrets here |
| `MONGO_EXPRESS_USER` | Root | Local database viewer username |
| `MONGO_EXPRESS_PASSWORD` | Root | Local database viewer password |

Compose also sets `ME_CONFIG_MONGODB_URL` (internal MongoDB address), `ME_CONFIG_MONGODB_ENABLE_ADMIN`, `ME_CONFIG_BASICAUTH_ENABLED`, `ME_CONFIG_BASICAUTH_USERNAME` and `ME_CONFIG_BASICAUTH_PASSWORD` for Mongo Express. Local secrets are kept in environment files outside version control.

## REST API

Base URL: `http://localhost:5000/api/v1`. Employee endpoints require `Authorization: Bearer <jwt>`.

| Method | Path (relative to base) | Success | Purpose |
| --- | --- | --- | --- |
| POST | `/user/signup` | 201 | Register with username, email and password |
| POST | `/user/login` | 200 | Login with username or email and password; returns JWT and user |
| GET | `/emp/employees` | 200 | List owned employees |
| POST | `/emp/employees` | 201 | Create an owned employee |
| GET | `/emp/employees/search` | 200 | Search owned employees |
| GET | `/emp/employees/:eid` | 200 | Read an owned employee |
| PUT | `/emp/employees/:eid` | 200 | Update an owned employee |
| DELETE | `/emp/employees?eid=...` | 204 | Delete an owned employee; empty response body |

`GET http://localhost:5000/health` is public and outside the API prefix. Uploaded pictures are served at `/uploads/<generated-filename>`.

### Employee data

```json
{
  "first_name": "Alex",
  "last_name": "Morgan",
  "email": "alex@example.com",
  "position": "Developer",
  "department": "Engineering",
  "salary": 65000,
  "date_of_joining": "2026-01-15"
}
```

POST and PUT accept JSON or multipart/form-data with the seven employee fields and an optional file field named `profile_picture`. Salary strings from multipart requests are converted and validated. The owner is derived from the verified JWT, never from a submitted user ID. GET responses include the stored picture path and employee ID. List and search return an object containing `success`, `total` and `employees` (an empty array when no matches exist).

Search example:

```text
GET /api/v1/emp/employees/search?department=Engineering&position=Developer
```

Either parameter may be used independently; both together apply AND matching. Search is case-insensitive, supports partial matches, validates query values and escapes regex metacharacters. The search route precedes the dynamic employee ID route.

## Authentication, authorization and security

Signup validates usernames (3–30 letters, digits or underscores), email and passwords (8–72 characters with uppercase, lowercase and a digit). Passwords are hashed using bcryptjs. Login verifies the supplied credentials and signs a JWT with the user's ID as its subject.

The React AuthContext stores the JWT and basic user details in localStorage. The shared Axios request interceptor attaches the Bearer token. Refreshing the page preserves the session; a 401 from a protected API clears it and redirects to login. Logout clears local session state. Protected routes prevent unauthenticated navigation, including browser-back navigation. Backend authorization is independent of these frontend checks.

Employee queries include the authenticated user's ID in the filter, including search, read, update and deletion. An employee owned by another user is treated as not found. Zod validates request data, search parameters and IDs. Helmet provides security headers, CORS allows the configured origin, and the upload route overrides the resource policy so the frontend can display pictures. Authentication requests share a limit of 10 per 15 minutes per IP; the general API limit is 100 per 15 minutes per IP. The frontend handles 429 responses without crashing.

Multer limits uploads to one JPEG, PNG or WebP image up to 2 MiB. MIME and binary signatures are checked, filenames use UUIDs and controlled extensions, and the database stores only the generated path. Replacing or deleting an employee picture triggers best-effort file cleanup. Image paths are not accepted as arbitrary client-supplied filenames.

Errors use JSON messages and appropriate statuses (400 validation, 401 authentication, 403/404 authorization or missing resources, 409 conflicts, 429 throttling, 500 unexpected errors). No raw stack traces should be displayed by the UI.

## Frontend

| Route | Screen | Access |
| --- | --- | --- |
| `/login` | Login | Public |
| `/signup` | Registration | Public |
| `/employees` | Directory and search | Authenticated |
| `/employees/add` | Create employee | Authenticated |
| `/employees/:id` | Employee profile | Authenticated |
| `/employees/:id/edit` | Update employee | Authenticated |
| `*` | Not Found | Public |

`DashboardLayout` provides responsive navigation and logout. `EmployeeForm` is shared by add/edit pages and validates fields and pictures, with a local preview. The directory uses the server search endpoint, displays employee thumbnails or placeholders and requires confirmation before deletion. Axios calls are kept in `src/api/`; the authentication state is managed in `AuthContext`. Material UI supplies responsive components, labeled fields, loading indicators and error feedback. Salary display uses CAD as a presentation convention.

## Logging and health check

Winston writes `backend/logs/application.log` and `backend/logs/errors.log` (inside Docker: `/app/logs`). Request logs contain HTTP method, route path, status, duration and authenticated user ID when available. They do not intentionally log request bodies, passwords, authorization headers or full JWTs. Startup errors are currently logged using their error messages; these may include connection details and should be sanitized before production use.

`GET /health` returns HTTP 200 when MongoDB is connected, for example:

```json
{
  "status": "ok",
  "service": "employee-management-api",
  "timestamp": "2026-01-15T12:00:00.000Z",
  "database": "connected"
}
```

It returns 503 with an unhealthy status if the database disconnects. Compose checks this endpoint for backend readiness.

## API testing

Import `backend/postman/101337849_COMP3123_Assignment2.postman_collection.json` into Postman. Set the collection base URL to the running backend. Follow the collection's folder order, run signup/login before protected requests and select local image fixtures manually for multipart requests. Run rate-limit tests last or after a fresh limiter window. Use disposable test data only.

The following table describes the expected API and UI behavior:

| Scenario | Expected result |
| --- | --- |
| Signup, login by username/email | 201, 200; JWT returned on login |
| Invalid credentials, duplicate signup, invalid fields | 401, 409, 400 |
| Create, list, view, update, delete own records | 201, 200, 200, 200, 204 |
| Search by department, position, both, mixed case, no match | 200; correct owned results or empty array |
| Valid picture, wrong type, oversized file | Successful upload; invalid uploads rejected |
| Replace/delete picture | New picture displayed; old file cleaned up where practical |
| A and B have separate employee records | Each sees/searches only their own records |
| A accesses B's record and vice versa (GET, PUT, DELETE) | 404 or 403; target record unchanged |
| Missing, invalid or expired JWT | 401; protected UI redirects |
| Login/signup limit exceeded | 429; user-friendly UI error |
| Logout and direct protected URL | Redirect to login |
| Health endpoint and logs | Healthy response and sanitized request logs |
| Compose restart | Database and pictures remain in named volumes |

# MERN Task Manager

A simple task manager built for DevOps practice.

- **Frontend:** React (Vite), Redux Toolkit, React Router, Axios
- **Backend:** Node.js, Express, Mongoose, JWT (bcryptjs for password hashing)
- **Database:** MongoDB Atlas
- **Tests:** Jest + Supertest (backend), Vitest + React Testing Library (frontend)

## Project structure

```
task-manager/
├── backend/
│   ├── server.js              # entry point (loads env, connects DB, starts server)
│   ├── src/
│   │   ├── app.js             # Express app (CORS, routes, error handling)
│   │   ├── config/db.js
│   │   ├── models/            # User, Task
│   │   ├── controllers/       # authController, taskController
│   │   ├── routes/            # authRoutes, taskRoutes
│   │   ├── middleware/        # auth (JWT), errorHandler
│   │   └── utils/             # validators, generateToken
│   ├── tests/                 # unit + Supertest integration tests
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/axios.js       # Axios instance with JWT interceptor
│   │   ├── app/store.js       # Redux store
│   │   ├── features/          # authSlice, tasksSlice
│   │   ├── components/        # Navbar, TaskForm, TaskItem, TaskList, FormInput, Alert, ProtectedRoute
│   │   ├── pages/             # Login, Register, Dashboard
│   │   ├── utils/             # validators, getErrorMessage
│   │   └── tests/
│   └── .env.example
└── package.json               # convenience scripts
```

## Prerequisites

- Node.js 18+ and npm
- A MongoDB Atlas cluster (free M0 tier is fine)

## 1. MongoDB Atlas setup

1. Create a cluster and a database user (username + password).
2. Under **Network Access**, allow your IP address (use `0.0.0.0/0` only for practice).
3. Click **Connect → Drivers** and copy the connection string.

## 2. Install

```bash
npm run install:all
```

## 3. Configure environment variables

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env`:

| Variable | Description |
| --- | --- |
| `PORT` | API port (default `5000`) |
| `MONGO_URI` | Atlas connection string (include the database name, e.g. `/task-manager`) |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `CLIENT_URL` | Frontend origin allowed by CORS (`http://localhost:5173`) |

Edit `frontend/.env`:

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend API base URL (`http://localhost:5000/api`) |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## 4. Run in development

Use two terminals:

```bash
npm run dev:backend    # http://localhost:5000
npm run dev:frontend   # http://localhost:5173
```

Open http://localhost:5173, create an account, and start adding tasks.

## 5. Build

```bash
npm run build
```

The frontend build is written to `frontend/dist`. Serve it with any static host, or locally with `npm --prefix frontend run preview`. Start the API in production mode with `npm start`.

Note: `VITE_API_URL` is baked in at build time, so set it before running the build.

## 6. Tests

```bash
npm test                 # backend + frontend
npm run test:backend
npm run test:frontend
```

- **Backend** tests use `mongodb-memory-server`, an in-memory MongoDB. No Atlas connection or `.env` file is needed. The first run downloads a MongoDB binary (cached afterwards), so internet access is required once. In CI, cache `~/.cache/mongodb-binaries`.
- **Frontend** tests run in jsdom with the API layer mocked.

What is covered:

| Area | Tests |
| --- | --- |
| Backend unit | Validators, JWT generation |
| Backend integration (Supertest) | Register, login, auth middleware, task CRUD, validation errors, per-user data isolation, health check |
| Frontend | Validators, `TaskForm`, `TaskItem`/`TaskList`, Login page, auth and tasks Redux slices |

## API reference

All task routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | `{ name, email, password }` → `{ token, user }` |
| POST | `/api/auth/login` | `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | Current user |
| GET | `/api/tasks` | List the logged-in user's tasks |
| POST | `/api/tasks` | Create task `{ title, description?, status?, dueDate? }` |
| GET | `/api/tasks/:id` | Get one task |
| PUT | `/api/tasks/:id` | Update task (any of the fields) |
| DELETE | `/api/tasks/:id` | Delete task |

`status` is one of `todo`, `in-progress`, `done`. Errors return `{ message, errors? }` with status 400 (validation), 401 (auth), 404 (not found) or 409 (duplicate email).

## Notes

- The JWT is stored in `localStorage` to keep the app simple. For higher security, use httpOnly cookies.
- Never commit `.env` files. They are listed in `.gitignore`.

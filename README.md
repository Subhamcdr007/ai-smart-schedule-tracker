# AI Smart Schedule Tracker

A personal productivity web app to manage daily tasks, track study progress,
and stay organised. Users register, log in, and manage their own tasks with
priorities, categories, due dates, search, filters, and a progress dashboard.

> **Note on the name:** the "AI" part is planned, not implemented yet — see
> [Future improvements](#future-improvements). What works today is a complete
> authenticated task manager.

## Features

- Register and log in with email + password (passwords stored as bcrypt hashes)
- JWT authentication — each user only sees and edits their own tasks
- Create, edit, complete, and delete tasks
- Task priority (Low / Medium / High), category, status, and due date
- Search tasks by title; filter by status and priority
- Dashboard with total / pending / completed counts and a progress bar
- Dark mode toggle, toast notifications, edit and delete-confirmation modals
- Task statistics endpoint (`GET /tasks/stats`)

## Tech stack

| Layer    | Technology                                             |
|----------|--------------------------------------------------------|
| Backend  | Python, FastAPI, Uvicorn                               |
| Database | PostgreSQL via SQLAlchemy (`psycopg2-binary`)          |
| Auth     | JWT (`python-jose`), bcrypt password hashing (`passlib`) |
| Frontend | HTML, CSS, vanilla JavaScript (`fetch` API)            |
| Config   | Environment variables via `python-dotenv`              |

## Project structure

```text
backend/
  app.py            FastAPI app, CORS, routers, / and /health endpoints
  auth.py           Password hashing, JWT creation, get_current_user
  database.py       SQLAlchemy engine/session, get_db dependency
  models/           Database tables: user.py, task.py
  schemas/          Pydantic request validation: user.py, task.py
  routes/           API endpoints: users.py (register/login), tasks.py (CRUD)
  requirements.txt  Python dependencies
  .env.example      Template for environment variables (copy to .env)
frontend/
  html/             index.html (dashboard), login.html, register.html
  css/style.css     Styles, including dark mode
  js/               api.js (backend URL), login.js, register.js, script.js (dashboard)
```

## Setup

### 1. Backend

```bash
cd backend
python -m venv venv
# activate the virtual environment:
#   Windows:        venv\Scripts\activate
#   macOS / Linux:  source venv/bin/activate
pip install -r requirements.txt
```

Create your environment file from the template:

```bash
cp .env.example .env   # Windows: copy .env.example .env
```

Then edit `backend/.env` and fill in your own values:

```env
DATABASE_URL=postgresql+psycopg2://username:password@host:5432/database_name
SECRET_KEY=replace-with-a-long-random-string
```

- `DATABASE_URL` must point to a PostgreSQL database you control (local or
  hosted). The app creates the `users` and `tasks` tables automatically on
  startup.
- `SECRET_KEY` signs the JWT tokens. Use a long random string and never
  commit the real `.env` file.

Run the backend (from inside the `backend/` folder, on port 8000):

```bash
uvicorn app:app --reload --port 8000
```

Check it is running: open <http://127.0.0.1:8000/health> or the interactive
API docs at <http://127.0.0.1:8000/docs>.

### 2. Frontend

Serve the `frontend/` folder on port 5500 — for example with the VS Code
**Live Server** extension — then open:

```text
http://127.0.0.1:5500/frontend/html/register.html
```

The frontend talks to the backend at `http://127.0.0.1:8000`
(see `frontend/js/api.js`), and the backend's CORS settings allow the
Live Server origin on port 5500.

## API endpoints

| Method | Endpoint               | Auth | Description                                   |
|--------|------------------------|------|-----------------------------------------------|
| GET    | `/`                    | No   | Welcome message                               |
| GET    | `/health`              | No   | Health check                                  |
| POST   | `/register`            | No   | Create an account (JSON: username, email, password) |
| POST   | `/login`               | No   | Log in (form fields: `username` = email, `password`); returns a JWT |
| GET    | `/tasks`               | Yes  | List own tasks; supports `status`, `title`, `sort_by`, `order`, `limit` (default 10), `offset` |
| POST   | `/tasks`               | Yes  | Create a task                                 |
| PUT    | `/tasks/{task_id}`     | Yes  | Update a task (partial updates allowed)       |
| PUT    | `/tasks/{task_id}/complete` | Yes | Mark a task as completed                 |
| DELETE | `/tasks/{task_id}`     | Yes  | Delete a task                                 |
| GET    | `/tasks/stats`         | Yes  | Total / pending / completed counts            |

Authenticated requests send the token as a header:
`Authorization: Bearer <token>`. Tokens expire after 60 minutes.

## Future improvements

- **Local AI assistant with Ollama** *(planned, not implemented)* — smart
  scheduling suggestions without relying on paid APIs.
- Allow clearing a task's due date from the edit form.
- Automated tests for the API.
- Deployment (hosted backend + database) with production CORS settings.

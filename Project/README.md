# Campus Pathfinder – Reproducible Setup

This repository hosts Team 29's Campus Pathfinder: a Flask backend that serves
building data and schedules, plus a React/Vite frontend that renders routes on
a Leaflet map. Follow the steps below to bring the project up on a fresh
machine.

## Prerequisites

- Python 3.10 or newer (the dev team uses 3.12)
- Node.js 18 or newer (npm ships with Node)
- Git
- (Optional) A Quest schedule you can copy as plain text for testing

> All commands below assume Windows PowerShell. Adjust activation commands if
> you use a different shell.

## 1. Clone the repository

```powershell
git clone https://git.uwaterloo.ca/se101-fall2025/projects/project_team_29.git
cd project_team_29/Project
```

## 2. Set up Python dependencies

```powershell
python -m venv .venv
.\.venv\Scripts\activate
pip install --upgrade pip
pip install -r src/requirements.txt
```

## 3. Install frontend dependencies

```powershell
cd frontend
npm install
cd ..
```

## 4. Configure environment variables (optional)

Most developers rely on the defaults, but you can override them by copying the
sample file:

```powershell
Copy-Item .env.example .env
```

- `VITE_API_BASE` controls the frontend's API URL (default is
    `http://localhost:5000/api`).
- The legacy MySQL variables are ignored by the current JSON-based importer,
    so you can leave them untouched unless you switch back to the database
    workflow.

## 5. Run the application

### One-command launcher (recommended)

```powershell
python run_dev.py
```

This starts the Flask API on `http://localhost:5000` and the Vite dev server on
`http://localhost:5173`. Press `Ctrl+C` to stop both processes.

### Manual start (if you prefer separate terminals)

```powershell
# Terminal 1 – backend
.\.venv\Scripts\activate
python src/shortestPath.py

# Terminal 2 – frontend
cd frontend
npm run dev
```

## 6. Import a schedule

1. Open `http://localhost:5173` in a browser.
2. Follow the onboarding steps: copy your Quest class schedule, paste it into
     the text area, and click **Continue**.
3. The backend stores the parsed data in `src/schedule_data.json`; the frontend
     immediately loads the routes for the selected day.

### CLI fallback (only if the UI is unavailable)

```powershell
.\.venv\Scripts\activate
python src/schedule_importer.py import --source path\to\raw_schedule.txt
```

The command writes `src/schedule_data.json` and `src/schedule.txt`, which the
backend reads on the next request.

## 7. Useful commands

- `npm run build` (inside `frontend`) – production build of the React app.
- `npm run lint` – lint the frontend source.
- `python -m pytest` – run any Python unit tests (none ship by default, but the
    command is ready if you add some).

## 8. Troubleshooting

- **Frontend cannot reach the API**: confirm the backend is running on port
    5000 and that `VITE_API_BASE` matches the URL.
- **Schedule shows no classes**: ensure your pasted Quest text includes the
    term header and daily entries; re-import if needed.
- **Port already in use**: change the backend port by editing
    `src/shortestPath.py` and update `VITE_API_BASE` accordingly.

You now have a reproducible setup for the Campus Pathfinder application. Enjoy
plotting those campus routes!

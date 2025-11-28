# Project Team 29 Campus Pathfinder

This repository bundles two pieces that now run together:

- Flask backend (`src/shortestPath.py`) – serves building data, pathfinding, and class-travel endpoints.
- React frontend (`frontend/`) – interactive map that consumes the API.

## Prerequisites

- Python 3.10+ with `pip install -r requirements.txt` (or install `flask`, `flask-cors`, `pymysql`).
- Node 18+ with npm available on your `PATH`.
- `schedule_importer.py` credentials saved via the login command (see below).

## Importing Your Schedule

1. Save the Quest export text to `src/schedule.txt` (or any path).
2. Log in so credentials are stored in `~/.schedule_session`:
   ```bash
   python src/schedule_importer.py login --host <mysql-host> --port <port> --database SE101_Team_29
   ```
3. Import the classes:
   ```bash
   python src/schedule_importer.py import -f src/schedule.txt
   ```

The importer creates/updates the `ScheduleData` table in MySQL. The Flask server reads directly from the same credentials.

## Running Backend + Frontend Together

Use the cross-platform helper at the repo root:

```bash
python run_dev.py
```

The script launches the Flask server (port 5000) and `npm run dev` (frontend Vite dev server). Stop with `Ctrl+C`; both child processes terminate automatically.

> Tip: you can also paste the Quest export directly in the web UI (left sidebar) and click **Import Schedule**. The site posts to the same importer endpoint added to the backend.

## Manual Commands (if you prefer separate terminals)

```bash
# Backend
python src/shortestPath.py

# Frontend
cd frontend
npm install  # first time only
npm run dev
```

## API Endpoints Snapshot

- `GET /api/buildings` – list of building codes, names, coordinates.
- `POST /api/path` – shortest path between two building codes (`{"from": "MC", "to": "RCH"}`).
- `GET /api/schedule/travel?date=YYYY-MM-DD` – ordered legs between the buildings scheduled on that date.

The React app now offers a date picker to draw your daily route and individual building-to-building lookups.

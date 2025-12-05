% Test Plan – Campus Pathfinder

**Title:** Campus Pathfinder Verification Plan  
**Author:** Quinn Wang (q242wang)  
**Date:** December 5, 2025  

---

## 1. Introduction

This document outlines the strategy for validating Team 29's Campus Pathfinder
application. The system consists of a Flask backend that parses Quest schedule
text into JSON, exposes routing endpoints, and a React/Vite frontend that
visualizes daily walking routes with Leaflet. The objective of this plan is to
confirm functional correctness, data persistence, and the reliability of the
user flows for importing schedules and viewing paths.

Goals:
- Ensure API endpoints respond with correct data and error handling.
- Verify the schedule importer captures term, class, and location metadata.
- Validate the React UI renders schedules, badges, and map routes accurately.
- Provide confidence that core workflows (import schedule, view routes, create
	ad-hoc routes) continue to work as new features are added.

---

## 2. Test Coverage

### 2.1 Unit Tests

- **Backend parsing utilities** (`schedule_importer.py`):
	- Term/date parsing, duplicate detection, and JSON serialization.
	- Error scenarios for malformed input or missing sections.
- **Routing logic** (`shortestPath.py` helpers):
	- Graph construction routines (haversine distance, Dijkstra path selection).
	- Schedule leg transformation (prev/next class mapping, missing data guards).
- **Frontend components** (`App.tsx`, `Onboarding.tsx`):
	- Component rendering with mocked props (React Testing Library).
	- State reducers and derived labels for route displays.

### 2.2 Integration Tests

- **API Endpoint Tests** (pytest + Flask test client):
	- `GET /api/buildings` returns building metadata snapshot.
	- `POST /api/path` calculates distances for representative building pairs.
	- `GET /api/schedule/travel` streams a full day with previous/next context.
	- `POST /api/schedule/import` accepts Quest text and persists JSON.
- **Frontend ↔ Backend smoke tests** (Playwright/Cypress):
	- Import schedule via UI and verify classes appear in the sidebar.
	- Select class, confirm map polyline fetched and rendered.
	- Run quick-route picker to request arbitrary building path.

### 2.3 End-to-End Regression Checklist

- Launch `run_dev.py`, import latest schedule, cycle through multiple days,
	and confirm the route overlay matches expectations.
- Verify first/last class messaging, distance formatting, and fallback copy.
- Confirm caching behaviour when the importer retries with stored Quest text.

---

## 3. Omissions & Risks

- **Performance and load testing** are deferred; campus-scale datasets remain
	small, and no SLA has been defined.
- **Security testing** (penetration, authz, secrets scanning) is out of scope
	for this iteration.
- **Cross-browser UI coverage** limited to Chromium-based browsers; Safari and
	mobile responsive behaviour will be addressed later.
- **Accessibility audits** (WCAG/ARIA) are not yet automated; manual review is
	encouraged but optional at this stage.
- **Offline support / service worker** scenarios are not targeted.

---

## 4. Test Data & Environments

- Primary development environment: Windows 10/11 with Python 3.12 and Node 18.
- Backend tests rely on fixture JSON files representing realistic schedules.
- Frontend integration tests use mock fetch intercepts when live backend is
	unavailable, otherwise run against localhost ports `5000` and `5173`.
- Logs are captured through `schedule_importer` and Flask stdout for
	troubleshooting.

---

## 5. Maintenance

- Update coverage map whenever new endpoints or UI features are introduced.
- Record regression outcomes in `docs/test_report.md`.
- Revisit omissions quarterly to determine whether performance, security, or
	accessibility testing needs to be promoted into scope.

This plan will evolve as requirements change; contributions should reference
this document in merge requests to demonstrate adequate testing.

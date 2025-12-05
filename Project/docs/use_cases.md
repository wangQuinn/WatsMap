# Use Cases

This document describes the primary use cases for the Waterloo Schedule & Commute Optimization App. Each use case outlines the user goal, actors involved, preconditions, triggers, and the expected system behavior, based on the finished implementation.

---

## UC-1: Import Class Schedule

Primary Actor: User  
Goal: Load a student’s schedule into the system.

Preconditions:
- User has copied a schedule from Quest or UW Flow.
- The app is running.

Trigger:
- User pastes their schedule and submits.

Main Flow:
1. User pastes schedule text.
2. System parses course entries.
3. System stores schedule in the database.
4. System confirms successful import.

Postconditions:
- Classes are added and visible in the app.

Alternate Flows:
- Invalid format → system asks user to try again.
- Duplicate schedule → system updates existing entries.

---

## UC-2: View Schedule for a Specific Day

Primary Actor: User

Preconditions:
- A schedule has already been imported.

Trigger:
- User selects a date.

Main Flow:
1. User picks a date.
2. System retrieves classes between start_date and end_date.
3. System sorts entries by time.
4. Classes are displayed for that day.

Postconditions:
- User sees a clean daily schedule.

---

## UC-3: Generate Daily Travel Routes Between Buildings

Primary Actor: User / System

Preconditions:
- There are multiple classes on the chosen day.

Trigger:
- User loads schedule or requests route.

Main Flow:
1. System extracts building codes.
2. Buildings are mapped into a graph structure.
3. A route is generated between each building.
4. Route is passed to the frontend.

Postconditions:
- User has travel steps between buildings.

Alternate:
- Only one class → no route required.

---

## UC-4: Display Map and Route Paths

Primary Actor: User

Preconditions:
- A travel route has been generated.

Trigger:
- User navigates to the map screen.

Main Flow:
1. System loads map view.
2. Routes and markers are shown.
3. User views the path between buildings.

Postconditions:
- Visual map and path displayed.

---

## UC-5: Retrieve Travel Plan via Backend API

Primary Actor: System / Developer

Preconditions:
- Database and API are running.

Trigger:
- Request made to:
  /travel?date=YYYY-MM-DD

Main Flow:
1. System queries classes for that date.
2. Extracts buildings in order.
3. Returns the JSON response.

Postconditions:
- Response is usable by frontend.

Example Response:
[
  { "from": "STC", "to": "MC" },
  { "from": "MC", "to": "E7" }
]

---

## UC-6: View Daily Commute Plan

Main Flow:
1. User opens their daily schedule.
2. Classes + travel are shown in order.
3. User sees where to go next.

Success Guarantee:
- User understands next destination and route.

---

## Notes

These use cases match implemented features:
- Schedule import + parsing
- Route generation
- Map visualization
- Travel planning API

No hypothetical features are included.


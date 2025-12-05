# Domain Model

## Overview
The domain model describes the core entities, data structures, and relationships in the application. These entities define how schedule data, routing, and buildings interact. The domain model reflects the system that was implemented in the final project.

---

## Core Entities

### 1. User
Represents a student using the application.

**Attributes**
- user_id
- email
- saved schedule data

**Relationships**
- A User owns many ScheduleEntries.
- A User can access many TravelRoutes.

---

### 2. ScheduleEntry
Represents a single class in a user’s schedule.

**Attributes**
- term
- course_code
- course_name
- component (LEC/TUT/LAB)
- days
- time
- room
- instructor
- start_date
- end_date

**Relationships**
- A ScheduleEntry belongs to a User.
- A ScheduleEntry is associated with a Building.

---

### 3. Building
Represents a campus building (e.g., STC, MC, E7).

**Attributes**
- building_name
- latitude
- longitude

**Relationships**
- A Building can appear in many ScheduleEntries.
- Buildings are used as nodes in the routing graph.

---

### 4. TravelRoute
Represents a path between two buildings for a specific date.

**Attributes**
- building_from
- building_to
- path coordinates
- estimated travel time

**Relationships**
- TravelRoutes are generated using schedule and building data.
- A User may have multiple TravelRoutes per day.

---

### 5. Graph
Represents the map and routing logic.

**Attributes**
- nodes (Buildings)
- edges (paths)
- computed routes

**Relationships**
- Graph uses Buildings as nodes.
- Graph output is used to create TravelRoutes.

---

## Entity Relationship Diagram (Text)

User (1) ──────────────── (many) ScheduleEntry  
ScheduleEntry ──────────→ Building  
Building ───────────────→ Graph Node  
Graph ─────────────────→ TravelRoute  
User (1) ─────────────── (many) TravelRoute  

---

## Data Flow

1. User imports or pastes class schedule.
2. Parser extracts and stores ScheduleEntries into the database.
3. The app retrieves classes for a specific selected date.
4. Building names are extracted from ScheduleEntry data.
5. Graph-based routing generates TravelRoutes.
6. TravelRoute results are visualized on the frontend map.

---

## Notes
- Schedule storing and route generation were implemented with SQL + API endpoints.
- Routing and schedule parsing are the core system processes.
- This domain model represents the final architecture of the deployed app version.

---

## Final Version Scope
This domain model corresponds to the app features present in UWay:
- schedule parsing and storage
- building extraction
- routing and map display
- graph-based pathfinding
- frontend visualization of TravelRoutes

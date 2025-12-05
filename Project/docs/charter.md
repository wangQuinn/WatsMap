# UWay — Project Charter

## Project Title
UWay — Waterloo Schedule & Commute Optimization App

## Project Overview
UWay is a web application that helps University of Waterloo students navigate their daily class schedules by automatically generating walking routes between campus buildings. The system imports a student’s Quest schedule, identifies the buildings associated with each class, and computes the optimal walking path between consecutive classes using a custom routing graph. UWay reduces confusion and stress by providing a clear, visual representation of the student’s daily schedule and required travel paths.

Unlike earlier conceptual drafts, the final SE101 implementation focuses on **schedule import, routing, and map visualization**, without real-time transit, mobile notifications, or user accounts.

## Vision
To provide Waterloo students with a unified tool that combines their class schedule with campus navigation. UWay enables students to quickly determine where they need to go next and how to get there efficiently. The long-term vision includes expanding routing capabilities, improving map accuracy, and optionally supporting other campuses or advanced travel-time calculations.

## Goals and Objectives
- Implement a reliable text-based schedule import system compatible with Quest format.  
- Extract course times, rooms, buildings, and dates from schedule text.  
- Construct a campus routing graph using buildings as nodes and paths as edges.  
- Use Dijkstra’s algorithm to generate optimal walking routes between consecutive classes.  
- Display the daily schedule and routes on an interactive Leaflet map.  
- Provide a clear and minimal user interface that supports quick day-to-day use.

*(Goals updated to match what was actually built.)*

## Scope

### **In Scope (MVP – Delivered)**
- Schedule import via plain-text parsing from Quest.  
- Storage of schedule entries in SQL.  
- Extraction of building codes and mapping to coordinates.  
- Graph-based routing (nodes = buildings, edges = walkable paths).  
- Route computation using Dijkstra’s algorithm.  
- Interactive map rendering with Leaflet.  
- Daily schedule viewer showing classes and travel transitions.  
- Frontend–backend integration via REST API.

### **Out of Scope (Not Implemented)**
- Real-time transit, biking routes, or multi-modal travel.  
- Push notifications or “When to Leave” alerts.  
- Authentication or multi-user accounts.  
- Mobile app (the final project is a web application).  
- Integration with Quest API or official UW data feeds.  

## Stakeholders
- **Development Team (SE101 Team 29):** Designers, frontend engineers, backend engineers.  
- **University of Waterloo Students:** Primary end users requiring schedule navigation assistance.  
- **Teaching Staff (TAs, Instructors):** Evaluate design, implementation, and documentation.  

## Success Criteria
- Entire schedule successfully imports and parses.  
- Daily classes load correctly with accurate times and buildings.  
- Routing graph generates correct shortest paths between buildings.  
- Leaflet map displays paths and markers without errors.  
- Smooth integration between parser, backend, routing engine, and frontend.  
- Full MVP demonstration performed successfully during project presentation.

## Timeline & Milestones (Actual Sprint-Aligned Version)
- **Sprint 1:** Leaflet map prototype; SQL scheduling design.  
- **Sprint 2:** Building-node and edge graph structure; mock frontend.  
- **Sprint 3:** Dijkstra’s routing implementation; rejection of Floyd–Warshall for performance reasons.  
- **Sprint 4:** Integration, bug fixing, date-format corrections, class-label polishing (LEC/TST/SEM).  

*(This timeline reflects what your team actually did.)*

## Constraints & Assumptions
- Quest schedule text has consistent formatting for parsing.  
- Routing graph accuracy depends on correct building coordinates and manually defined paths.  
- No user login system; all schedule data is stored locally or per session.  
- Map rendering depends on Leaflet tile servers and network access.  

## Risks
- Schedule importer may fail due to irregular Quest formatting.  
- Incorrect building data could break route generation.  
- Merge conflicts between backend and frontend during integration.  
- DD/MM vs. MM/DD date format inconsistencies.  
- Limited time for full debugging and map refinement.

## Deliverables
- Fully functional UWay MVP with schedule import, routing, and map visualization.  
- Routing engine implementing Dijkstra’s algorithm.  
- SQL-backed storage for schedule entries.  
- Frontend map and schedule viewer.  
- Final documentation:  
  - Project Charter  
  - Domain Model  
  - User Stories  
  - Use Cases  
  - Sprint Retrospectives  
  - User Manual  
- Demo and final project presentation.


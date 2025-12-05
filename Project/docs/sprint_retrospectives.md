# Sprint Retrospectives — UWay

---

## Sprint 1 Retrospective

### Goal
Establish the foundational infrastructure for UWay by preparing the mapping prototype and outlining the approach for schedule storage and backend design.

### Planned Tasks
- Display a campus map using Leaflet  
- Plan out the scheduling system and its SQL schema  
- Define early backend architecture (high-level only)  
- Set up GitLab workflows, team structure, and initial documentation  

### Completed Tasks
- Leaflet map successfully displayed (“showing map” prototype)  
- Initial schedule-handling design drafted, including SQL persistence plan  
- High-level backend layout and workflow discussed  
- Team roles clarified and issue board usage started  

### Strengths (What Went Well and Why)
- Early visualization (Leaflet) helped define core app direction  
- Productive discussions led to clear backend planning  
- Team adopted GitLab workflows early, improving organization  

### Challenges (What Could Be Improved)
- Scheduling and SQL plan was still conceptual, requiring refinement later  
- Some early tasks lacked concrete acceptance criteria  

### Lessons Learned & Process Improvements
- Visual prototypes accelerate decision-making  
- Clear definition of completed work is essential for Sprint 2  

### Outcome and Impact
Sprint 1 laid the groundwork for both the mapping and scheduling components, giving the team a shared plan for future development.

---

## Sprint 2 Retrospective

### Goal
Build the underlying graph data model for routing and introduce the first functional frontend components.

### Planned Tasks
- Formally define building nodes and path edges  
- Begin constructing the graph representation of campus  
- Build a mock frontend to test data flow  
- Expand schedule-related backend planning from Sprint 1  

### Completed Tasks
- Graph setup completed:  
  - **Buildings → nodes**  
  - **Paths → edges**  
- Basic graph structure created to support shortest-path algorithms  
- Mock frontend developed to visualize routing and building selection  
- Initial data-flow between frontend routing interface and backend established  

### Strengths (What Went Well and Why)
- Strong separation of concerns between graph logic, routing, and frontend  
- Team collaborated effectively across backend and frontend  
- Graph representation allowed smooth transition into Sprint 3 algorithm work  

### Challenges (What Could Be Improved)
- Frontend-backend communication required multiple adjustments  
- Some ambiguity around how the graph would scale with additional buildings  

### Lessons Learned & Process Improvements
- Establishing data format standards early avoids rewrite later  
- Mock UIs are valuable for testing backend assumptions  

### Outcome and Impact
Sprint 2 created the entire routing foundation and allowed algorithm development to begin immediately in Sprint 3.

---

## Sprint 3 Retrospective

### Goal
Implement the shortest-path algorithm and finalize the routing engine.

### Planned Tasks
- Evaluate potential shortest-path algorithms  
- Implement the selected routing algorithm  
- Integrate graph lookup logic for building-to-building travel  
- Ensure performance remains acceptable for all campus buildings  

### Completed Tasks
- Considered **Floyd-Warshall**, but rejected because:  
  - It performs *all-pairs* shortest paths  
  - It was unnecessary for UWay’s use case  
  - It would be slower for repeated lookups  
- Implemented **Dijkstra’s Algorithm**, which provided fast and efficient routing  
- Constructed full end-to-end building lookup → graph query → route generation  

### Strengths (What Went Well and Why)
- Dijkstra’s was highly efficient and met UWay’s performance needs  
- Algorithm integrated cleanly with the graph from Sprint 2  
- Team iterated quickly to choose and implement the optimal solution  

### Challenges (What Could Be Improved)
- Early consideration of Floyd-Warshall caused small delays  
- Integrating algorithmic logic required refactoring earlier code  

### Lessons Learned & Process Improvements
- Selecting the correct algorithm significantly reduces complexity later  
- Documenting trade-offs supports justifiable technical decisions  

### Outcome and Impact
Sprint 3 delivered the core routing engine powering UWay’s navigation system.

---

## Sprint 4 Retrospective

### Goal
Integrate all components, resolve conflicts, fix bugs, and deliver a polished MVP.

### Planned Tasks
- Merge frontend and backend components  
- Fix routing, scheduling, and importer bugs  
- Ensure all classes appear properly in daily schedule views  
- Add user-facing labels and UI polish  

### Completed Tasks
- **Merge conflicts resolved** between frontend UI and backend endpoints  
- Fixed issue where **not all classes appeared** for the selected day  
- Corrected schedule importer bug caused by **DD/MM vs MM/DD** parsing  
- Added **TST, LEC, SEM** labels to schedule entries  
- Improved synchronization between routing engine and schedule features  

### Strengths (What Went Well and Why)
- Team coordinated merges and integration effectively  
- Fast turnaround on major schedule and importer issues  
- End-to-end application fully operational with routing + schedule integration  

### Challenges (What Could Be Improved)
- Several bugs surfaced late due to delayed integration  
- Merge conflicts took longer than expected  

### Lessons Learned & Process Improvements
- Integration should begin earlier across all teams  
- Standardizing data formats prevents downstream parsing issues  

### Outcome and Impact
Sprint 4 delivered the complete UWay MVP with functioning routing, mapping, and scheduling components. The system is fully operational and ready for presentation.


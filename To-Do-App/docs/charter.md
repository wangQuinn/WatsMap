# Project Charter – Web-Access To-Do-App

## Purpose
We are building a web-accessible To-Do application that lets users manage tasks through a simple interface. The app will connect to a database so all changes are saved and tied to a `userid`. Our goal is to practice building core functionality, database integration, and a local web server using Flask.

## Scope
- Implement six core functions:  
  `add()`, `update()`, `delete()`, `next()`, `today()`, `tomorrow()`
- Each function updates the database.
- Run the app locally with Flask.
- Write a test plan and test cases.

## Deliverables
- `charter.md` file
- Requirements for each function
- Working implementation of all six functions
- Flask-based local web version
- Test plan + test cases

## Team Roles & Responsibilities
Each function will have **three roles**:  
1. **Developer** – implements the function  
2. **Tester** – writes and runs test cases for it  
3. **Reviewer** – approves/rejects the merge request  

| Function   | Developer | Tester | Reviewer |
|------------|-----------|--------|----------|
| add()      | Sam       | Quinn  | Kiana    |
| update()   | Quinn     | Kiana  | Sam      |
| delete()   | Kiana     | Wilson | Sam      |
| next()     | Wilson    | Sierra | Sam      |
| today()    | Sierra    | Sam    | Kiana    |
| tomorrow() | Quinn     | Wilson | Kiana    |

## Tools
- Python + Flask  
- SQL database (with `userid` support)  
- pytest for testing  
- Git for branches and reviews  

## Timeline
- **By Friday:** All functions implemented  
- **By end of Reading Week:** Test cases completed + merge requests approved

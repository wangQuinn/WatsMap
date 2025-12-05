# Automated Test Report (2025-12-05)

- **Command**: `python -m pytest tests --cov=src --cov-report=term --cov-fail-under=70 --log-file=logs/test.log`
- **Environment**: Windows 10, Python 3.12.6, pytest 8.4.2, pytest-cov 7.0.0

## Test Session Output
```
======================================================== test session starts =========================================================
platform win32 -- Python 3.12.6, pytest-8.4.2, pluggy-1.6.0
rootdir: C:\Users\tianl\q242wang\project_team_29\Project
plugins: cov-7.0.0, html-4.1.1, metadata-3.1.1
collected 13 items

tests\test_schedule_importer.py ...                                                                                             [ 23%]
tests\test_shortest_path.py ..........                                                                                          [100%]

=========================================================== tests coverage ===========================================================
__________________________________________ coverage: platform win32, python 3.12.6-final-0 ___________________________________________

Name                       Stmts   Miss  Cover
----------------------------------------------
src\__init__.py                0      0   100%
src\api.py                    35     35     0%
src\schedule_importer.py     102     17    83%
src\shortestPath.py          227     22    90%
----------------------------------------------
TOTAL                        364     74    80%
Required test coverage of 70% reached. Total coverage: 79.67%
========================================================= 13 passed in 0.75s =========================================================
```

## Test Logging (logs/test.log)
```
(no log entries were emitted at WARNING or higher; INFO messages are suppressed by pytest's log capture level)
```
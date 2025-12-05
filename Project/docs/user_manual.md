# Waterloo Schedule & Commute Optimization App – User Manual

## Application Name

Waterloo Schedule & Commute Optimization App

## Introduction

This user manual explains how to use the Waterloo Schedule & Commute Optimization App. The application allows a student to import their University of Waterloo class schedule, display their daily classes on a map, and automatically generate travel directions between buildings. The app calculates travel paths and helps students determine when to leave for each class.

## Application Features

* Import class schedule from Quest using copy-and-paste schedule text.
* View campus buildings and travel paths on an interactive map.
* Automatically calculates building-to-building routes based on your timetable.
* Onboarding screen to set up the schedule the first time the user opens the app.
* Displays classes by date and calculates travel transitions between buildings.
* Supports daily navigation and route generation.

## System Requirements

* Laptop or desktop environment using a local development server (current version).
* Modern browser (Chrome, Firefox, Safari).
* Internet connection recommended for map rendering.

## First-Time Setup

1. Open the application.
2. On the onboarding page, follow the prompt to paste your schedule text from Quest.
3. Submit the schedule and the system will parse and store it automatically.
4. The initial schedule import will allow the application to generate routes.

## How to Import Your Schedule

1. Log into Quest and navigate to "Class Schedule."
2. Copy the full text of your schedule.
3. Paste it into the onboarding input field.
4. Press **Submit**.

After successful import, the app stores your schedule and you can proceed to the main interface.

## Using the Map View

The map displays the University of Waterloo campus. Each class location is converted into a building on the map. The app calculates the path between each building based on your timetable.

### Main Actions

* View daily classes and class times.
* See the route between consecutive classes.
* Use the map to preview your path.

## Schedule and Route Logic

The backend automatically:

* Extracts building locations from class rooms.
* Orders classes by time.
* Generates travel steps between buildings such as "STC → MC."

## Troubleshooting

### If your schedule does not import

* Ensure you copied the entire schedule including dates and times.
* Verify that formatting from Quest was not altered.
* Refresh and try again.

### If the map does not load

* Check your internet connection.
* Restart the application.

## Current Limitations

* The current version does not require user login accounts.
* Transit and real-time travel data is not included yet.
* Only supports Waterloo campus buildings and standard Quest schedule formatting.

## Future Enhancements

* Adding authentication and user profiles.
* Real-time transit data.
* Push notifications for departure reminders.




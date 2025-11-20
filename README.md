# Name of the Project
# BevoGuard


## Canvas / Slack group number 
55085_04

## Member Names
- Daniel Nguyen / dhn565 / DanielNguyen5
- Bethany Aung / bla2258 / bethany.aung
- Seher Taneja / st37674 / seher.taneja
- Gautham Saravanan / gs32497 / gautham.saravanan

## The Proposed Project
BevoGuard is a web application designed to help new Texas residents like students who are new to a city, or elderly populations track and understand safety issues in their neighbourhoods. These groups often face barriers to accessing reliable safety information, and BevoGuard provides a centralized, accessible platform to meet that need.
By combining official city incident data, alerts, and curated safety resources, BevoGuard provides a comprehensive view of local safety conditions. Residents can use BevoGuard to:
- Stay informed about incident events (crime reports, accidents, weather-related incidents) happening around them.
- Access resources such as safety guides, checklists, and hotlines tailored to specific risks.
- Explore locations (neighbourhoods, streets) with safety scores that reflect the frequency and type of crime incidents in that area.
This platform promotes civic engagement by making city data accessible, actionable, and transparent, helping underserved groups feel safer and better prepared in unfamiliar environments.

## Data sources 
- Austin City Data
  - https://data.austintexas.gov/
  - Public dataset of incidents, traffic, and safety data in Austin.
  - Plan for Phase II:
    - Use the Socrata Open Data API (SoQL queries) to pull JSON data on incidents and traffic. 
    - Filter by date and location to limit results to recent, relevant events.
    - Store in our database with attributes mapped to the Events and Locations models.
- Google Maps API
  - https://developers.google.com/maps/documentation/javascript/trafficlayer
  - Used for displaying maps, traffic layers, and converting between addresses and coordinates.
  - Plan for Phase II:
    - Use the Geocoding API to map addresses to coordinates.
    - Use the Traffic Layer and Maps JavaScript API to visualize event locations on an interactive map.
    - Only store metadata (coordinates, traffic conditions), not full map tiles.
- National Weather Service API
  - https://www.weather.gov
  - Provides real-time alerts for weather-related hazards.
  - Plan for Phase II:
    - Query the Alerts endpoint for Texas regions.
    - Parse JSON alert data (hazard type, severity, start/end times, affected counties).
    - Link weather events to locations and connect to relevant Resources (e.g. hurricane preparedness).
- FEMA Preparedness Guides
  - https://www.ready.gov
  - Curated safety and emergency preparedness resources.
  - Plan for Phase II:
    - Curate content by scraping HTML and/or linking directly to FEMA’s published guides.
    - Extract metadata (title, type, last updated) for the Resources model.
    - Store URLs or PDFs instead of raw scraping to preserve accuracy and accessibility.

## Model Pages
- Location (Neighbourhood or street, with safety data calculated into a score.)
- Events (weather, sidewalk hazards, transit issues)
- Resources (guides, checklists or safety materials linked to certain events or incidents)

## Number of instances of each model
- Location: ~500 instances
- Events: ~100 instances a week
- Resources: 50-70 instances

## Five Attributes per Model
**Locations:** 
- Name
- Type (street, neighbourhood)
- Latitude/Longitude
- Safety score (calculated based on crime-related incidents)
- Common area risks

**Events:** 
- Type of event (crime, weather, traffic incident)
- Date and time of the event
- Location (linked to the location model)
- Severity level
- Status (active/resolved)

**Resources:** 
- Title
- Type (checklist, guide, etc.)
- Source
- Topics
- Last updated

## Instances of each model must connect to instances of at least two other models
**Locations:**
- Each event occurs at a certain location
- Each location suggests resources based on the most common risks/incidents in that area

**Events:**
- Each event links to relevant safety resources (e.g: flood event -> flood preparedness guide)
- Each event occurs in a specific location.

**Resources:**
- Each location suggests resources based on the most common risks/incidents in that area
- Each event links to relevant safety resources (e.g: flood event -> flood preparedness guide)


## Describe two types of media for each model
**Location:** 
- Interactive maps
- Images
- Heat Zone maps
- Tables/Charts/graphs of incidents

**Events:** 
- URL to official warnings/alerts
- Interactive maps of the location
- Text descriptions/reports
- Images 


**Resources:** 
- Linked PDFs/articles
- Images and videos

## Describe three questions that your site will answer
- How safe is this neighbourhood compared to others?
- What incidents have recently occurred near me?
- What resources can help me prepare for or respond to these risks?

# Phase 1 

### Git SHA
- 86051ef663e85f7ded04b4d24923c5d318f95bc2

### Project leader (one per phase, pick and describe responsibilities)
- Gautham
- Built the react app and created the structure of the application. Created all model pages and instance pages and added connections to different pages and filled with temporary data. Designed Home and About page to show the project information with UI components. Created navigation bar to access all model pages effectively.

### Link to GitLab pipelines
- https://gitlab.com/danieln.guyen/cs373-fall-2025-55090_04/-/pipelines

### Link to website
- https://bevoguard.me/

### Estimated completion time for each member (hours: int)
- Gautham: 3 hours
- Daniel: 2.5 hours
- Seher: 2 hours
- Bethany: 2 hours

### Actual completion time for each member (hours: int)
- Gautham: 4 hours
- Daniel: 3 hours
- Seher: 3 hours
- Bethany: 3 hours

### Comments
- We thought this phase of the project would not take that long, but we underestimated it and took a while to finish right before the deadline. Instructions were clear and helped us divide up the responsibilities.

# Phase 2

### Git SHA
- 750df1b0983a1404ded0c4a30da67c88dbc598ce

### Project leaders (one per phase, pick and describe responsibilities)
- Bethany
- Helped deploy the backend to AWS EC2, created user stories, created pagination helper functions, created endpoints in the backend that return the requested formatted JSON data, created the tests for the endpoints, created the docker-compose.yml and Dockerfile for the backend, updated the makefile accordingly and helped created the UML diagram.

### Link to GitLab pipelines
- https://gitlab.com/gautham.saravanan-cs373/cs373-bevoguard/-/pipelines

### Link to website
- https://bevoguard.me/

### Link to backend API
- https://api.bevoguard.me/

### Link to API docs
- https://documenter.getpostman.com/view/48831577/2sB3QFRCmp


### Estimated completion time for each member (hours: int)
- Gautham: 10 hours
- Daniel: 10 hours
- Seher: 10 hours
- Bethany: 10 hours 

### Actual completion time for each member (hours: int)
- Gautham: 15 hours
- Daniel: 15 hours
- Seher: 20 hours
- Bethany: 25 hours

### Comments
- N/A


# Phase 3

### Git SHA
- 

### Project leaders (one per phase, pick and describe responsibilities)
- Seher
- 

### Link to GitLab pipelines
- https://gitlab.com/gautham.saravanan-cs373/cs373-bevoguard/-/pipelines

### Link to website
- https://bevoguard.me/

### Link to backend API
- https://api.bevoguard.me/

### Link to API docs
- https://documenter.getpostman.com/view/48831577/2sB3QFRCmp


### Estimated completion time for each member (hours: int)
- Gautham: 12 hours
- Daniel: 12 hours
- Seher: 12 hours
- Bethany: 12 hours 

### Actual completion time for each member (hours: int)
- Gautham:
- Daniel: 
- Seher: 
- Bethany: 

### Comments
- N/A
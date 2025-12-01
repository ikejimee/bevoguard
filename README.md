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
BevoGuard is a web application designed to help Austin residents—especially students new to the city and older adults—better understand safety conditions in their surrounding areas. These groups often face barriers accessing reliable local safety information, and BevoGuard provides a centralized and accessible platform focused specifically on Austin.

By aggregating official City of Austin incident data and relevant local news articles, BevoGuard gives users a clear and current view of safety activity in nearby neighbourhoods and streets.
Residents can use BevoGuard to:
- Stay informed about real-time incident events (crime reports, traffic collisions, weather-related alerts) occurring across Austin.
- Access news articles related to ongoing or recent safety concerns.
- Explore locations—such as neighbourhoods and streets—with safety scores that reflect the frequency and type of crime-related activity.

BevoGuard promotes civic awareness by making Austin city data transparent, interpretable, and useful, helping underserved groups feel safer, informed, and more confident navigating unfamiliar environments.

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
- Locations (Austin neighbourhoods and streets)
- Events (city-reported incidents such as crime, traffic, or weather-related alerts)
- Resources (news articles associated with specific events or locations)

## Number of instances of each model
- Location: ~400 instances
- Events: ~6000 instances
- Resources: ~100 instances

## Five Attributes per Model
**Locations:** 
- Name
- On-campus indicator
- Crime rate (how many crimes have happened in this location)
- Safety score (calculated based on crime-related incidents)
- Common area risks

**Events:** 
- Report date and time
- Crime type 
- Occurence date and time 
- Severity level
- Status (active/resolved)

**Resources:** 
- Title
- Description
- Source
- Topic
- Published date

## Instances of each model must connect to instances of at least two other models
**Locations:**
- Each location has many events associated with it (eg: burglary)
- Locations may surface news articles linked through those ievents

**Events:**
- Each event occurs at one specific location
- Events may link to news articles covering or referencing that event incident type or area

**Resources:**
- News resources may link to multiple events through the incident type 
- Resources are associated with locations where the most common types of those event incidents occured 


## Describe two types of media for each model
**Location:** 
- Heat map
- Interactive Map

**Events:** 
- Weather display of event
- Satellite view of event 


**Resources:** 
- Article snapshot
- QR code
- Image

## Describe three questions that your site will answer
- How safe is this neighbourhood compared to others?
- What safety-related incidents have recently occurred near me in Austin?
- What news coverage exists about ongoing incidents or risks in my area?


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
- Bethany: 15

### Comments
- N/A


# Phase 4

### Git SHA
- 

### Project leaders (one per phase, pick and describe responsibilities)
- Daniel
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
- Gautham: 5 hours
- Daniel: 5 hours
- Seher:5 hours
- Bethany: 5 hours 

### Actual completion time for each member (hours: int)
- Gautham:
- Daniel: 
- Seher: 
- Bethany: 

### Comments
- N/A
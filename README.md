# Name of the Project
# BevoWatch


## Canvas / Slack group number 
55085_04


## Member Names
- Daniel Nguyen / dhn565 / DanielNguyen5
- Bethany Aung / bla2258 / bethany.aung
- Seher Taneja / st37674 / seher.taneja
- Gautham Saravanan / gs32497 / gautham.saravanan


## The Proposed Project
BevoWatch is a web application designed to help new Texas residents like students who are new to a city, or elderly populations track and understand safety issues in their neighbourhoods. These groups often face barriers to accessing reliable safety information, and BevoWatch provides a centralized, accessible platform to meet that need.
By combining official city incident data, alerts, and curated safety resources, BevoWatch provides a comprehensive view of local safety conditions. Residents can use BevoWatch to:
- Stay informed about incident events (crime reports, accidents, weather-related incidents) happening around them.
- Access resources such as safety guides, checklists, and hotlines tailored to specific risks.
- Explore locations (neighbourhoods, streets) with safety scores that reflect the frequency and type of incidents in that area.
This platform promotes civic engagement by making city data accessible, actionable, and transparent, helping underserved groups feel safer and better prepared in unfamiliar environments.

## Three data sources 
- Austin City Data (RESTful) – incident reports, traffic, public safety data https://data.austintexas.gov/ (Socrata API)
- SpotCrime API https://spotcrime.com/
- Google Maps API (RESTful) – Traffic layer for geocoding + maps for reported issues
https://developers.google.com/maps/documentation/javascript/trafficlayer
- National Weather Service API – real-time weather alerts https://www.weather.gov
- FEMA Preparedness Guides – curated safety resources https://www.ready.gov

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
- Safety score (calculated)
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
- Heat Zone maps
- Tables/Charts/graphs of incidents

**Events:** 
- Interactive maps
- Text descriptions/reports
- URLs to official warnings/alerts

**Resources:** 
- Linked PDFs/articles
- Images and videos


## Describe three questions that your site will answer
- How safe is this neighbourhood compared to others?
- What incidents have recently occurred near me?
- What resources can help me prepare for or respond to these risks?
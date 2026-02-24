# Name of the Project
# BevoGuard


## Member Names
- Daniel Nguyen / dhn565 / DanielNguyen5
- Bethany Aung / bla2258 / bethany.aung
- Seher Taneja / st37674 / seher.taneja
- Gautham Saravanan / gs32497 / gautham.saravanan

## The Project
BevoGuard is a web application designed to help Austin residents—especially students new to the city and older adults—better understand safety conditions in their surrounding areas. These groups often face barriers accessing reliable local safety information, and BevoGuard provides a centralized and accessible platform focused specifically on Austin.

By aggregating official City of Austin incident data and relevant local news articles, BevoGuard gives users a clear and current view of safety activity in nearby neighbourhoods and streets.
Residents can use BevoGuard to:
- Stay informed about real-time incident events (crime reports, traffic collisions, weather-related alerts) occurring across Austin.
- Access news articles related to ongoing or recent safety concerns.
- Explore locations—such as neighbourhoods and streets—with safety scores that reflect the frequency and type of crime-related activity.

BevoGuard promotes civic awareness by making Austin city data transparent, interpretable, and useful, helping underserved groups feel safer, informed, and more confident navigating unfamiliar environments.

## Data sources 
- University Campus Recent Police Logs
  - https://police.utexas.edu/reports/daily-crime-log
  - Provides up-to-date reports of recent crimes and incidents occurring on or near the University of Texas at Austin campus.
- Open-Meteo Archive Weather API (RESTful)
  - https://archive-api.open-meteo.com/v1/archive
  - Provides the weather at a specific location
- NewsData.io (RESTful)
  - https://newsdata.io/api/1/news
  - Delivers structured news articles from worldwide sources, allowing queries by keyword, topic, location, and date to retrieve relevant real-time or historical news.
- MapTiler Geocoding API
  - Converts location names and addresses into geographic coordinates used for mapping, heatmaps, and satellite views.
- MapTiler Maps / Satellite Tiles API
  - Provides satellite imagery and map tiles used to display interactive maps and event-specific satellite views.

## Model Pages
- Locations (Austin neighbourhoods and streets)
- Events (city-reported incidents such as crime, traffic, or weather-related alerts)
- Resources (news articles associated with specific events or locations)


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


## What you can find out
- How safe is this neighbourhood compared to others?
- What safety-related incidents have recently occurred near me in Austin?
- What news coverage exists about ongoing incidents or risks in my area?


### Link to website
- https://bevoguard.me/

### Link to backend API
- https://api.bevoguard.me/

### Link to API docs
- https://documenter.getpostman.com/view/48831577/2sB3QFRCmp




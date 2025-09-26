# Name of the Project
# BevoWatch


## Canvas / Slack group number 
55085_04


## Member Names
Daniel Nguyen dhn565 DanielNguyen5
Bethany Aung bla2258 bethany.aung
Seher Taneja st37674 seher.taneja
Gautham Saravanan gs32497 gautham.saravanan


## The Proposed Project
BevoWatch is a web application that helps UT Austin students to track and understand safety issues in their neighborhoods. By combining official city crime data, live traffic conditions, and real-time weather alerts, the app provides a comprehensive view of hazards that affect daily life. Residents can use BevoWatch to:
- Stay informed about crime trends in their area.
- View current traffic disruptions and hazards.
- Get instant updates on weather alerts (like flooding or storms) that may affect student resident safety.
This platform promotes civic engagement by making city data accessible, actionable, and transparent, helping students stay safe and advocate for improvements.

## Three data sources 
- Austin City Data (RESTful) – incident reports, traffic, public safety data https://data.austintexas.gov/ (Socrata API)
- SpotCrime API - https://spotcrime.com/
- Google Maps API (RESTful) – Traffic layer for geocoding + maps for reported issues https://developers.google.com/maps/documentation/javascript/trafficlayer
- National weather service API www.weather.gov
- Waze API - https://developers.google.com/waze
FBI Crime Data API (RESTful) – nationwide crime statistics https://cde.ucr.cjis.gov/LATEST/webapp/#/pages/docApi

## Model Pages
- Crime
- Alerts (weather, sidewalk hazards, transit issues)
- Construction/Traffic

## Number of instances of each model
- 100 a week for crime
- 50 alerts a week
- 50 a day for traffic

## Five Attributes per Model
**Crime:** 
- The type of crime
- Location
- Date
- Severity level
- Active/Fixed

**Alerts:** 
- Type of alert
- Severity/urgency level
- Time period
- Response type (shelter, evacuate)
- Status (active/resolved)

**Construction/Traffic:** 
- Road/Intersection/Location
- Severity
- Time stamp
- Active/Resolved
- Type

## Instances of each model must connect to instances of at least two other models
**Crime:**
- Crimes causing traffic disruptions
- Weather affects incidents such as car accidents

**Alerts:**
- There could be an alert for crime and you get more info from other crime instance pages
- There could be an alert for traffic disruptions/accidents

**Construction/Traffic:**
- There could be an alert for traffic disruptions/accidents
- Crimes causing traffic disruptions


## Describe two types of media for each model
**Crime:** 
- Interactive maps
- Text reports

**Alerts:** 
- Map
- Text alerts

**Construction/Traffic** 
- Live traffic maps
- Congestion visual (colour map)


## Describe three questions that your site will answer
- What recent crimes have been reported in neighbourhood?
- What current traffic hazards might affect my commute?
- Are there any active alerts that pose risk to safety?
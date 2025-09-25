# Name of the Project
# Map My Meal 


## Canvas / Slack group number 
55085_04


## Member Names
Daniel Nguyen dhn565 DanielNguyen5
Bethany Aung bla2258 bethany.aung
Seher Taneja st37674 seher.taneja
Gautham Saravanan gs32497 gautham.saravanan


## The Proposed Project


## Three data sources 
- https://apiportal.211.org/ - 211 National Data Platform (we can use this to find information on programs, hotlines, services) [Organizations and Resources]
- Trip Advisor API https://www.tripadvisor.com/developers - Used to get reviews and locations of places
- Eventbrite API https://eventbrite.com - Used to scrape information on food and drink events
- Place Reviews | Maps JavaScript API https://developers.google.com/maps/documentation/javascript/place-reviews - Used to get reviews and locations of places

## Three Models
- Cheapest groceries
- Cheapest eateries/restaurants
- Cheapest meal prep recipes

## Number of instances of each model
- Organizations: 20
- Resources: 50
- Events: 50

## Five Attributes per Model
- Organizations: location, capacity, services, online availability, type of organization
- Resources: org name, services (includes medical services nearby, education, financial aid, legal assistance), eligibility, languages supported, location, topic
- Events: name, location, start time, date, duration, type of event, in person/online, registration open

## Instances of each model must connect to instances of at least two other models
**Organizations**
- Connect to resources: any resources put out by the organization
- Any events held by the organization
**Resources**
- Connect to organizations that are referenced by resources
- Connect to events related to the resource article
**Events**
- Connect to resources event may be promoting
- Connect to organization that is hosting event


## Describe two types of media for each model
- **Organizations:** Link to organization, image of organization, text describing organization
- **Resources:** link to resource, text, images
- **Events:** link to event page, images of event, map for event location, countdown till event start


## Describe three questions that your site will answer
- What are the most affordable restaurants or eateries near me?
- Where can I find the best deals on groceries in my area?
- What are some budget-friendly meal prep recipes I can make at home?
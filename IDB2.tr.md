# Purpose/motivation, frontend, backend, database, user stories, data scraping, your API documentation, models, instances, toolchains, and hosting


# Purpose/Motivation
BevoGuard is a web application designed to help new Texas residents, such as students new to a city, or elderly populations, track and understand safety issues in their neighbourhoods. These groups often face barriers to accessing reliable safety information, and BevoGuard provides a centralized, accessible platform to meet that need.
By combining official city incident data, alerts, and curated safety resources, TexasWatch provides a comprehensive view of local safety conditions. 
Residents can use BevoGuard to:
Stay informed about incident events (crime reports, accidents, weather-related incidents) around them.
Access resources such as safety guides, checklists, and hotlines tailored to specific risks.
Explore locations (neighbourhoods, streets) with safety scores that reflect the frequency and type of incidents in that area.
This platform promotes civic engagement by making city data accessible, actionable, and transparent, helping underserved groups feel safer and better prepared in unfamiliar environments.

# User Stories
1. As a student new to UT Austin, I want to see safety advice recommended for my surrounding area's common risks, so that I know how to prepare for and avoid dangerous events around my area.
Response: Hey, that sounds like a good feature to add to our web app. We do not have a backend yet so we will be implementing that in phase 2 or 3. Estimated time: 3 hours.

2. As a new Texas resident, I want to learn more about an individual event. For example, how did a specific traffic accident happen? What were the causes? Is there any more context that may seem important? This may help me better prepare for the future.
Response: Hello. That is a good idea! We do not currently have a backend so we will be implementing this in more detail during phase 2/3. Estimated time: 2 hours.

3. As a new person to the city, this user is having trouble learning locations and street names. This user would like for maps of where the safety issues are to be on the website.
Response: Hello. Thanks for the recommendation. This is a useful idea that will benefit many users. As we do not have a current working backend, we will be implementing this in phase 2/3. We estimate it will take around 5 hours.

4. Hey! As a non-Texas resident who doesn't know much about the area, I'd love to see an interactive dashboard that highlights recent incidents and safety trends in my neighborhood, and it should preferably be filterable based on the type of crime, so that I can make informed security decisions and stay vigilant in protecting myself and my roommates.
Response: Hi. The interactive dashboard sounds like a great idea. We do not have a current backend, so we will be implementing this feature in phase 2/3. We estimate it will take around 6 hours.

5. I’m just in Austin for the weekend and want to check out different parts of the city, so having a safety score for each neighborhood would help me figure out which areas feel safer to explore and which ones I should be a little more cautious in.
Response: Hello, thanks for your request. It is nice to see that our planned safety score feature can accommodate both residents and visitors to Austin. We're already planning to implement this feature and expect it to be completed sometime during phase 2 or phase 3. Expected time: ~2 hours

6. This user is a new resident to Austin and is trying to avoid dangerous events by looking at your website. The user wishes for more contrast to be made between the severity and statuses of the events, such as by color coding the severities and color coding the status, so the user can assess the situation at a quick glance.
Response: Hello, thanks for your request. This is a great idea and would really highlight the severity of certain levels of certain events. We can implement it in around phase III when we cover more filtering and searching in our backend. I expect this will take us about 2-3 hours to implement.

7. As a prospective UT Austin student looking for off-campus housing, I want to compare safety scores and incident types across multiple neighborhoods side-by-side so that I can make an informed decision about where to live based on my safety priorities.
Response: Hello, thanks for the request. Being able to compare the safety scores and certain incident types side by side would allow the users of the web app to make more informed decisions. We approximate that this will be implemented in phase 3 once we can implement more filter options in the backend for the incident types. This will probably take 4-5 hours to complete.

8. While using BevoGuard, this user discovered that he is in a quite dangerous area. This user wants to have educational content (articles, videos, infographics, ect..) that discuss crime trends and prevention.
Response: Hello, thank you for the request. We are aiming to have all sorts of informative guides for different kinds of incidents such as ones relating to crime. We are looking to implement and expand the types of infographics of our resources as we develop our web app. We expect to have all of this information completed and displayed on our web app in phase 3 and will probably take around 2-4 hours.

9. As a UT student who frequently studies late at night in various campus libraries, I notice that while BevoGuard shows me crime incidents near different areas, I have to manually check each location separately to plan my safe route home. I would like to see a safe route planner feature or a map view that highlights the safest walking paths between two campus locations based on recent incident data, so I can quickly determine the best way to get back to my dorm or apartment without having to check multiple individual building pages.
Response: Hello, thanks for your request. While we will be adding interactive maps for locations on our web app, we do not think this feature will be in scope of our project. Let us know if you have any other requests and we'll see what we can do.

10. As a UT student who commutes to campus and different internships, I would want BevoGuard to analyze past incidents and identify which routes or neighborhoods have higher safety risks during different times of day, so I can personalize my travel not only based on traffic but on personal safety trends that regular apps don’t have.
Response: Hey there! We think we will be able to do the neighborhoods in Phase III, but the specific routes are out of scope for this project.


# API documentation 
https://documenter.getpostman.com/view/48831577/2sB3QFRCmp

# Models/Instances
Location (Neighbourhood or street, with safety data calculated into a score.)
Events (weather, sidewalk hazards, transit issues)
Resources (guides, checklists or safety materials linked to specific events or incidents)

# Tool chains
React-Bootstrap: React bootstrap gives us all the styling and layout power of Bootstrap while keeping our project consistent with React’s component-based structure. This helps us because it makes building responsive, modern components faster in React apps.
Python/Flask: We used Python with Flask to implement our RESTful backend, defining API endpoints that query our cloud-hosted database through SQLAlchemy. Data was programmatically scraped, cleaned, and inserted into the database, and our Flask routes expose the processed information to the frontend through well-structured JSON responses.
The application is containerized using Docker, with Gunicorn.


# Hosting
AWS: AWS provides us with cloud hosting that lets us deploy our application. It offers reliable infrastructure, global availability, and S3 to support everything on our website.
Backend: We hosted the backend on AWS EC2.

# Frontend
The frontend of our website is built with React and serves as the main interface for users to interact with the application. It communicates with the Flask backend through RESTful API calls to display data about Locations, Events, and Resources. The interface is designed with a focus on clarity and usability, featuring pages that dynamically render content based on API responses. Each component, such as the resource and event lists, uses React hooks to manage state, handle loading behavior, and update data when users navigate through paginated results. The frontend also includes client-side routing to allow navigation between pages without reloading, ensuring a responsive single-page application experience. Styling and layout are implemented using React Bootstrap, providing a consistent and modern visual design across all pages. The application includes UI elements like cards, buttons, and forms to maintain a cohesive structure.

# Backend
The backend of our website is built with Flask (Python) and handles all API requests, database operations, and application functionality. The backend contains models that define entities such as Locations, Events, and Resources, and routes manage client requests by querying and modifying data through SQLAlchemy ORM. The backend exposes RESTful API endpoints that support reading and serving data while also implementing pagination and the inclusion of related data via URL parameters. A PostgreSQL database stores all of the data, with many-to-many relationships established through association tables linking events, resources, and locations. The security and flexibility of the web app are ensured through environment variables and CORS configuration, while deployment is handled using AWS EC2 with Gunicorn. There is also a Postman documentation that accompanies the API, outlining each endpoint, its parameters, and example responses to guide future development and integration.

# Data Scraping
For data scraping, we collected external data from public RESTful APIs and integrated it into our backend to populate models such as events, locations, and resources. The retrieved JSON data was cleaned, transformed, and loaded into our database to ensure structured and consistent information across the application. This data was then visualized using MapTiler and Leaflet, which allowed us to create interactive media components such as heatmaps, weather overlays, and satellite image views that enhanced the user’s understanding of geographic and safety-related insights.

# Describe the architecture of the website
The frontend is structured into pages and components. The components, such as the Navigation Bar, are in this folder and can be imported and used by the other files. For the pages, it is separated into three different sections, 1 for each of our model pages in its respective folder. Also in the same folder is the file that generates instance pages. 

The backend follows a RESTful architecture built with Flask and SQLAlchemy, exposing endpoints for three main models - locations, events, and resources -along with relationship routes that connect them. Each model has its own /model and /model/<id> endpoints supporting pagination, and inclusion of related data through query parameters. The database schema uses three core model tables (resources, events, locations) connected by many-to-many association tables (resource_event, resource_location, event_location), allowing linking between entities. Data is seeded from JSON files through a script that normalizes and maps relationships using keyword and topic matching. The backend is containerized with Docker, using Gunicorn as the production server, and supports cross-origin requests for frontend integration. 


# Describe challenges you faced and how you overcame them 
## Backend deployment: 
A challenge I faced was getting AWS Elastic Beanstalk to properly deploy the backend of our code. With AWS unable to retrieve logs and the console error messages being relatively uninformative, we were recommended to switch to EC2 to host our backend as more of the teaching staff would be able to help if we came into any errors. Switching to EC2, which had a structured guide provided for the set up, allowed us to successfully deploy our backend and connect to the database.
## Frontend: 
Challenges I faced in the frontend was waiting for the backend and api to properly load the data so I could pull from the API link to the frontend. We had an issue where the data would not load and we were stuck for a couple of days. Thankfully, the issue was fixed and I was able to populate the fronted with the data.
## Connecting to the database: 
A challenge I faced was our backend not properly connecting to the AWS RDS. I was able to overcome this challenge by realising that the security group listed on the RDS inbound rules was incorrect and did not match our backend. By correcting the security group to ‘launch-wizard-2’, our backend was finally able to connect to the database.
## Data Scraping: 
A challenge I faced in the data scraping process was finding a free and reliable RESTful API that provided enough detailed information to populate all our model pages. Many APIs were either behind paywalls or lacked the necessary fields to meaningfully represent events, locations, and resources. Additionally, we needed a data source that could integrate smoothly with Leaflet and MapTiler, allowing us to visualize geographic data and generate rich, media-based representations on our map.

# Describes implementation of phase II features (e.g., database, pagination, data scraping)

Our application uses a PostgreSQL relational database hosted on AWS RDS to store all location, event, and resource data. The purpose of the database is to allow users to query public safety data efficiently and to support relationships across different types of information in the system. Our database contains many to many relationships between resources, events, and locations and this is implemented through different association tables.

Endpoints for each model/Pagination -  /locations, /events and /resources - were implemented using Flask routes that query the database through SQLAlchemy. Pagination was implemented using helper methods that extract the current page and result per page. The response includes pagination metadata such as total items, total pages, and whether next or previous pages existed. This structure ensured efficient data retrieval and consistent AI response formats for all models.

Data scraping was implemented to collect real-world information from public RESTful APIs related to Austin’s safety and resources. The data was retrieved, cleaned, and stored in structured JSON files for use across the backend models. This information was later visualized using Leaflet and MapTiler to create interactive features such as heatmaps, weather overlays, and satellite views, enhancing the application’s geographic insights.

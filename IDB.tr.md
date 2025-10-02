# Technical Report

# Purpose/Motivation
TexasWatch is a web application designed to help new Texas residents, such as students new to a city, or elderly populations, track and understand safety issues in their neighbourhoods. These groups often face barriers to accessing reliable safety information, and TexasWatch provides a centralized, accessible platform to meet that need.
By combining official city incident data, alerts, and curated safety resources, TexasWatch provides a comprehensive view of local safety conditions. 
Residents can use TexasWatch to:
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
Response: Hello, thanks for your request. It is nice to see that our planned safety score feature can accommodate both residents and visitors to Austin. We're already planning to implement this feature and expect it to be completed sometime during phase 2 or phase 3. Expected time: ~2 hours.


# API documentation 
https://documenter.getpostman.com/view/48831577/2sB3QFRCmp

# Models/Instances
Location (Neighbourhood or street, with safety data calculated into a score.)
Events (weather, sidewalk hazards, transit issues)
Resources (guides, checklists or safety materials linked to specific events or incidents)

# Tool chains
React-Bootstrap: React bootstrap gives us all the styling and layout power of Bootstrap while keeping our project consistent with React’s component-based structure. This helps us because it makes building responsive, modern components faster in React apps.

# Hosting
AWS: AWS provides us with cloud hosting that lets us deploy our application. It offers reliable infrastructure, global availability, and S3 to support everything on our website.

# Describes the architecture of the website
The architecture of the website is structured into the frontend and the backend. The backend is yet to be implemented, but we created it to make it easier to implement in future phases. The frontend is structured into pages and components. The components, such as the Navigation Bar, are in this folder and can be imported and used by the other files. For the pages, it is separated into three different sections, 1 for each of our model pages in its respective folder. Also in the same folder is the file that generates instance pages. Currently, we have sample data filled out for the instance pages and can connect to different instance pages from other models. We have it set up so that we can just extract data from the APIs, and then it will create an instance page for each data set.

# Describe challenges you faced and how you overcame them 
AWS: A challenge I faced was getting AWS Amplify to deploy and connect to my domain name. We spent a lot of time researching and discussing with the TAs how to connect the domain name from Namecheap to Amplify.
Frontend: A challenge I faced was ensuring everything ran and the instance pages were connected. I had to do a lot of trial and error. I had to modify the URL to direct it to a different page, which took some time to figure out how to do, but ultimately worked. Other than that, I did not have any significant challenges.
Backend: A challenge I faced was getting the GitLab API to return commit data dynamically for each team member, since the initial approach only gave the total commits, issues, etc. I overcame this by experimenting with the API docs and testing curl requests until the query worked. Another problem was configuring the GitLab CI pipeline, which kept failing due to dependency mismatches. I fixed this by simplifying the CI script so installs and builds ran in the right order as well as getting everyone else to review the CI pipeline.
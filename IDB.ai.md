# AI Report

# Summary of AI Interactions:
The only tool that we used was ChatGPT 5. It helped us:
Debug our code and help understand errors and where minor bugs were in my code. 
Generate a structure for API documentation and readme 
Understand how to use the Postman API
Correct spelling, grammar and punctuation 
Helping to set up a website on AWS
Helping to connect the domain name on Namecheap with AWS Amplify
Suggested alternatives for structuring the API calls, such as using async/wait instead of fetch

# Reflection on Use:
It explained possible causes for errors/bugs and recommendations to fixing it 
Explained how Postman API works and how to add parameters/endpoints
It explained how Amplify works and how to add name servers to Namecheap
It explained the pros and cons of both methods and suggested which context each would be better in

# How did you decide what to keep or ignore from the AI’s suggestions?
When I understood the AI's output response and thought they were reasonable suggestions I would implement them
Whenever I didn't understand what the output meant or why it recommended it, I would send further prompts for clarification
If the output for recommendations or documentation was obviously wrong, misleading or too complex I would ignore it
Overall, I ensured the only suggestions or fixes I took were ones I could understand and wouldn't impact my code in unexpected way that would create more bugs.
I would first read over the AI’s output to make sure I understand it and it was reasonable before implementing and checking correctness

# Did the AI ever produce an incorrect or misleading suggestion? How did you detect that?
Yes. Sometimes it would hallucinate aspects of the project when giving a base structure for the documentation. We would read these incorrect facts and disregard them.

# Evidence of Independent Work:
A snippet of code where we changed our own code in response to AI guidance is this:

My response before: 
app.get("/gitlab/statistics", (request, response) => {
fetch(`https://gitlab.com/api/v4/projects/${PROJECT_ID}/repository/commits?per_page=100`)
    .then((commitResponse) => commitResponse.json())
    .then((commitsData) => {
….
      }

# After the AI guidance I wrote this:
(DANIEL)
____

# What we learned by making this change _______.
(DANIEL)

# Integrity Statement:
We confirm that the AI was used only as a helper (explainer, debugger, reviewer) and not as a code generator. All code submitted is our own work.
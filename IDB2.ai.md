# AI Report

# Summary of AI Interactions:
The only tool that we used was ChatGPT 5. It helped us:
Debug our code and help understand errors and where minor bugs were in the code. 
Generate a structure for API documentation and readme 
Understand how to use the Postman API
Correct spelling, grammar and punctuation 
Helping to set up backend on AWS
Helped map hostname to backend URL using CNAMEs
Write test cases
Verify the correctness of regex 
Type hinting help 
Helped debug endpoint bugs 

# Reflection on Use:
It explained possible causes for errors/bugs and recommendations to fixing it 
Explained how Postman API works and how to add parameters/endpoints
It explained how Beanstalk and EC2 works
It explained the pros and cons of both methods and suggested which context each would be better in
It helped generate test cases that covered a wide range of edge cases in our code
It explained how to create and run docker images on git bash for EC2

# How did you decide what to keep or ignore from the AI’s suggestions?
When I understood the AI's output response and thought they were reasonable suggestions I would implement them
Whenever I didn't understand what the output meant or why it recommended it, I would send further prompts for clarification
If the output for recommendations or documentation was obviously wrong, misleading or too complex I would ignore it
Overall, I ensured the only suggestions or fixes I took were ones I could understand and wouldn't impact my code in unexpected ways that would create more bugs.
I would first read over the AI’s output to make sure I understand it and it was reasonable before implementing and checking correctness
I would run the test and compare the expected output that the AI gave to the expected output I believed was right

# Did the AI ever produce an incorrect or misleading suggestion? How did you detect that?
Yes. Sometimes it would hallucinate aspects of the project when giving a base structure for the documentation. We would read these incorrect facts and disregard them.


# Evidence of Independent Work:
A snippet of code where we changed our own code in response to AI guidance is this:

# Code before: (app.py)
load_dotenv()

api = Flask(__name__)
CORS(api)

# Code after: 
load_dotenv()

api = Flask(__name__)
CORS(api, resources={r"/*": {"origins": "*"}})

# What we learned by making this change:
The CORS is configured more explicitly for which routes and origins would be allowed. In particular it ensures every endpoint can be accessed from any frontend URL and increases the security and control of our website. 

# Integrity Statement:
We confirm that the AI was used only as a helper (explainer, debugger, reviewer) and not as a code generator. All code submitted is our own work.

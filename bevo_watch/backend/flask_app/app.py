import os
from flask import Flask
from flask_cors import CORS
from sqlalchemy import create_engine
from models import Location, Event, Resource

#from models import

api = Flask(__name__)
CORS(api)

#DATABASE_URL = "postgresql://"
#engine = create_engine(DATABASE_URL)

@api.get("/api/health")
def health():
    return {"status":"ok"}, 200

    
    
# #-------HELPERS--------    
# # Pagination   

# #------LOCATION--------

# @api.route('/location', methods=["GET"]) # fix
# def get_location():
#     pass

# @api.route('/location/<int: location_id>', methods=["GET"]) # fix
# def get_location_by_id(location_id):
#     pass



# #---------EVENT--------

# @api.route('/event', methods=["GET"]) # fix
# def get_event():
#     pass


# @api.route('/event/<int: event_id>', methods=["GET"]) # fix
# def get_event_by_id(event_id):
#     pass


# #------RESOURCE--------

# @api.route('/resource=', methods=["GET"]) # fix
# def get_resource():
#     pass

# @api.route('/resource/<int: resource_id>', methods=["GET"]) # fix
# def get_resource_by_id(resource_id):
#     pass




if __name__ == "__main__":
    api.run(port=5000, debug=True)
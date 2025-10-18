import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from models import db, Location, Event, Resource

load_dotenv()

api = Flask(__name__)
CORS(api)

# load the DB URL from environment
api.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", "sqlite:///local.db")
api.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# bind db to the API
db.init_app(api)


@api.get("/api/health")
def health():
    return {"status":"ok"}, 200

    
    
#-------HELPERS--------    
# Pagination   

#------LOCATION--------

@api.route('/locations', methods=["GET"]) # fix
def get_locations():
    pass

@api.route('/locations/<string:location_id>', methods=["GET"]) # fix
def get_location_by_id(location_id):
    pass



#---------EVENT--------

@api.route('/events', methods=["GET"]) # fix
def get_events():
    pass


@api.route('/events/<string:event_id>', methods=["GET"]) # fix
def get_event_by_id(event_id):
    pass


#------RESOURCE--------

@api.route('/resources', methods=["GET"]) # fix
def get_resources():
    pass

@api.route('/resources/<string:resource_id>', methods=["GET"]) # fix
def get_resource_by_id(resource_id):
    pass




if __name__ == "__main__":
    with api.app_context(): # local only!!
        db.create_all()
    api.run(port=5000, debug=True)
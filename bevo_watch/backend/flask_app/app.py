import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
try:
    from .models import db, Location, Event, Resource  # when running as a package
except ImportError:
    from models import db, Location, Event, Resource   # when running as a module
    
from sqlalchemy.orm import Query

load_dotenv()

api = Flask(__name__)
CORS(api)

DB_ENGINE = os.getenv("DB_ENGINE", "postgresql")
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_HOST = os.getenv("DB_HOST")
DB_PORT = os.getenv("DB_PORT")
DB_NAME = os.getenv("DB_NAME")

DATABASE_URL = f"{DB_ENGINE}://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

api.config["SQLALCHEMY_DATABASE_URI"] = DATABASE_URL
api.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# bind db to the API
db.init_app(api)

@api.route("/")
def main_route():
    return jsonify({"message": "Bevo Watch API is running"}), 200


@api.get("/health")
def health():
    return {"status":"ok"}, 200

    
    
#-------HELPERS--------    
# Pagination   
def get_pagination_params() -> tuple[int, int]:
    """
    Extract page and per_page from request args
    Applies default values 
    """
    # reads page and per page from request args with defaults
    page = request.args.get("page", "1") # if the parameter is missing, default to 1
    per_page = request.args.get("per_page", "10") # if the parameter is missing, default to 10
    
    # if the paramters are not integers or less than 1, give default values
    try: 
        page = int(page)
    except ValueError:
        page = 1
        
    try:
        per_page = int(per_page)
    except ValueError:
        per_page = 10
    
    if page < 1:
        page = 1
    if per_page < 1:
        per_page = 10

    return page, per_page
    
def apply_pagination(query: Query, page: int, per_page: int) -> list:
    """
    Uses offset and limit to apply pagination to a query and return its results
    """
    # calculate offset (pages to skip based on page and per_page)
    offset = (page - 1) * per_page

    return query.offset(offset).limit(per_page).all()

def get_pagination_info(page: int, per_page: int, total_items: int) -> dict:
    """
    Builds pagination JSON info for page info like total pages, current page, per page, page, has_next, has_prev 
    """
    total_pages = (total_items + per_page - 1) // per_page  # ceiling division
    
    # safety check
    if total_pages < 1:
        total_pages = 1
        
    has_prev = page > 1
    has_next = page < total_pages
    
    return {
        "total_items": total_items,
        "total_pages": total_pages,
        "page": page,
        "per_page": per_page,
        "has_prev": has_prev,
        "has_next": has_next
    }
    

# Sorting/filtering helper methods (phase III)

#------LOCATION--------

@api.route('/locations', methods=["GET"]) # fix
def get_locations():
    page, per_page = get_pagination_params()
    
    query = Location.query
    total_items = query.count() # total items before pagination (no of rows)
    current_page_rows = apply_pagination(query, page, per_page)
    
    page_info = []
    for loc in current_page_rows:
        page_info.append(loc.to_dict())
    
    pagination_info = get_pagination_info(page, per_page, total_items)
   
    return {"data": page_info,
            "pagination": pagination_info}, 200

@api.route('/locations/<int:location_id>', methods=["GET"]) # fix
def get_location_by_id(location_id):
    location_item = Location.query.get(location_id)
    
    if not location_item:
        return {"error": "Location not found"}, 404

    return {"data": location_item.to_dict()}, 200


#---------EVENT--------

@api.route('/events', methods=["GET"]) # fix
def get_events():
    page, per_page = get_pagination_params()
    
    query = Event.query
    total_items = query.count() # total items before pagination (no of rows)
    current_page_rows = apply_pagination(query, page, per_page)
    
    page_info = []
    for event in current_page_rows:
        page_info.append(event.to_dict())
    
    pagination_info = get_pagination_info(page, per_page, total_items)
   
    return {"data": page_info,
            "pagination": pagination_info}, 200

@api.route('/events/<int:event_id>', methods=["GET"]) # fix
def get_event_by_id(event_id):
    event_item = Event.query.get(event_id)
    
    if not event_item:
        return {"error": "Event not found"}, 404

    return {"data": event_item.to_dict()}, 200


#------RESOURCE--------

@api.route('/resources', methods=["GET"]) # fix
def get_resources():
    page, per_page = get_pagination_params()
    
    query = Resource.query
    total_items = query.count() # total items before pagination (no of rows)
    current_page_rows = apply_pagination(query, page, per_page)
    
    page_info = []
    for res in current_page_rows:
        page_info.append(res.to_dict())
    
    pagination_info = get_pagination_info(page, per_page, total_items)
   
    return {"data": page_info,
            "pagination": pagination_info}, 200

@api.route('/resources/<int:resource_id>', methods=["GET"]) # fix
def get_resource_by_id(resource_id):
    resource_item = Resource.query.get(resource_id)
    
    if not resource_item:
        return {"error": "Resource not found"}, 404

    return {"data": resource_item.to_dict()}, 200




if __name__ == "__main__":
    with api.app_context(): # local only!!
        db.create_all()
    api.run(port=5000, debug=True)
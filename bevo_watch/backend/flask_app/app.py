import os
import sys
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from utils_search import apply_search, build_highlights

try:
    from .models import db, Location, Event, Resource  # when running as a package
except ImportError:
    from models import db, Location, Event, Resource   # when running as a module
    
from sqlalchemy.orm import Query, joinedload 



def _compute_database_uri() -> str:
    """
    Build a safe SQLALCHEMY_DATABASE_URI:
    1) In tests, force in-memory SQLite.
    2) If DATABASE_URL / SQLALCHEMY_DATABASE_URI is set, use it.
    3) Else assemble Postgres from parts (include :port only if numeric).
    4) Else fallback to local SQLite file.
    """
    # 1) Tests: detected either via FLASK_ENV=testing or pytest import
    if os.getenv("FLASK_ENV") == "testing" or "pytest" in sys.modules:
        return "sqlite:///:memory:"

    # 2) Full URL provided?
    direct = os.getenv("DATABASE_URL") or os.getenv("SQLALCHEMY_DATABASE_URI")
    if direct:
        return direct

    # 3) Assemble from parts
    # Pick ONE driver you actually intend to use:
    #   - "postgresql+psycopg"   -> psycopg v3
    #   - "postgresql+psycopg2"  -> psycopg2 (binary)
    engine = os.getenv("DB_ENGINE", "postgresql+psycopg2")
    user   = os.getenv("DB_USER")
    pwd    = os.getenv("DB_PASSWORD") or ""
    host   = os.getenv("DB_HOST")
    port   = os.getenv("DB_PORT")
    name   = os.getenv("DB_NAME")

    if user and host and name:
        hostpart = host
        if port:
            try:
                hostpart = f"{host}:{int(port)}"  # include only numeric port
            except ValueError:
                pass
        return f"{engine}://{user}:{pwd}@{hostpart}/{name}"

    # 4) Dev fallback (prevents import-time failure)
    return "sqlite:///app.db"


load_dotenv()

api = Flask(__name__)
CORS(api, resources={r"/*": {"origins": "*"}})

# DB_ENGINE = os.getenv("DB_ENGINE", "postgresql")
# DB_USER = os.getenv("DB_USER")
# DB_PASSWORD = os.getenv("DB_PASSWORD")
# DB_HOST = os.getenv("DB_HOST")
# DB_PORT = os.getenv("DB_PORT")
# DB_NAME = os.getenv("DB_NAME")

# DATABASE_URL = f"{DB_ENGINE}://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

api.config["SQLALCHEMY_DATABASE_URI"] = _compute_database_uri()
api.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# bind db to the API
db.init_app(api)

# NEW (create tables if they don't exist)
with api.app_context():
    try:
        db.create_all()
    except Exception as e:
        api.logger.exception("DB init failed")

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
    
    
def _parse_include() -> set[str]:
    raw_include = request.args.get("include", "")
    return {part.strip().lower() for part in raw_include.split(",") if part.strip()}

# Sorting/filtering helper methods (phase III)

#------LOCATION--------
@api.route('/locations', methods=["GET"])
def get_locations():
    q = request.args.get("q", "")
    page, per_page = get_pagination_params()

    query = Location.query
    query, fields = apply_search(query, Location, q,
        fields=["name", "city", "risk"]
    )

    total_items = query.count()
    current_page_rows = apply_pagination(query, page, per_page)

    items = [l.to_dict() for l in current_page_rows]
    highlights = build_highlights(current_page_rows, q, fields)

    pagination = get_pagination_info(page, per_page, total_items)

    return {
        "items": items,
        "pagination": pagination,
        "applied": {"q": q},
        "highlights": highlights
    }, 200

@api.route('/locations/<string:location_ext_id>', methods=["GET"])
def get_location_by_id(location_ext_id):
    includes = _parse_include()

    query = Location.query
    if "events" in includes:
        query = query.options(joinedload(Location.events))
    if "resources" in includes:
        query = query.options(joinedload(Location.resources))

    location_item = query.filter_by(external_id=location_ext_id).first()
    if not location_item:
        return {"error": "Location not found"}, 404

    data = location_item.to_dict()

    if "events" in includes:
        data["events"] = [event.to_dict() for event in location_item.events]
    if "resources" in includes:
        data["resources"] = [res.to_dict() for res in location_item.resources]

    return {"data": data}, 200


#---------EVENT--------
@api.route('/events', methods=["GET"])
def get_events():
    q = request.args.get("q", "")
    page, per_page = get_pagination_params()

    query = Event.query

    query, fields = apply_search(query, Event, q,
        fields=["type", "severity", "status"]
    )

    total_items = query.count()
    current_page_rows = apply_pagination(query, page, per_page)

    items = [e.to_dict() for e in current_page_rows]
    highlights = build_highlights(current_page_rows, q, fields)

    pagination = get_pagination_info(page, per_page, total_items)

    return {
        "items": items,
        "pagination": pagination,
        "applied": {"q": q},
        "highlights": highlights
    }, 200

@api.route('/events/<string:event_ext_id>', methods=["GET"])
def get_event_by_id(event_ext_id):
    includes = _parse_include()

    query = Event.query
    if "locations" in includes:
        query = query.options(joinedload(Event.locations))
    if "resources" in includes:
        query = query.options(joinedload(Event.resources))

    event_item = query.filter_by(external_id=event_ext_id).first()
    if not event_item:
        return {"error": "Event not found"}, 404

    data = event_item.to_dict()

    if "locations" in includes:
        data["locations"] = [loc.to_dict() for loc in event_item.locations]
    if "resources" in includes:
        data["resources"] = [res.to_dict() for res in event_item.resources]

    return {"data": data}, 200


#------RESOURCE--------
@api.route('/resources', methods=["GET"])
def get_resources():
    q = request.args.get("q", "")
    page, per_page = get_pagination_params()

    query = Resource.query
    query, fields = apply_search(query, Resource, q,
        fields=["title", "topic", "source"]
    )

    total_items = query.count()
    current_page_rows = apply_pagination(query, page, per_page)

    items = [r.to_dict() for r in current_page_rows]
    highlights = build_highlights(current_page_rows, q, fields)

    pagination = get_pagination_info(page, per_page, total_items)

    return {
        "items": items,
        "pagination": pagination,
        "applied": {"q": q},
        "highlights": highlights
    }, 200


@api.route('/resources/<string:resource_ext_id>', methods=["GET"])
def get_resource_by_id(resource_ext_id):
    includes = _parse_include()

    query = Resource.query
    if "events" in includes:
        query = query.options(joinedload(Resource.events))
    if "locations" in includes:
        query = query.options(joinedload(Resource.locations))

    resource_item = query.filter_by(external_id=resource_ext_id).first()
    if not resource_item:
        return {"error": "Resource not found"}, 404

    data = resource_item.to_dict()

    if "events" in includes:
        data["events"] = [event.to_dict() for event in resource_item.events]
    if "locations" in includes:
        data["locations"] = [loc.to_dict() for loc in resource_item.locations]

    return {"data": data}, 200

# ---------- RELATIONSHIP ENDPOINTS ----------

# ---- Event Relationships ----
@api.route("/events/<string:event_ext_id>/locations", methods=["GET"])
def get_event_locations(event_ext_id):
    event = Event.query.filter_by(external_id=event_ext_id).first()
    if not event:
        return {"error": "Event not found"}, 404
    return {"event_id": event.external_id, "locations": [l.to_dict() for l in event.locations]}, 200


@api.route("/events/<string:event_ext_id>/resources", methods=["GET"])
def get_event_resources(event_ext_id):
    event = Event.query.filter_by(external_id=event_ext_id).first()
    if not event:
        return {"error": "Event not found"}, 404
    return {"event_id": event.external_id, "resources": [res.to_dict() for res in event.resources]}, 200


# ---- Location Relationships ----
@api.route("/locations/<string:loc_ext_id>/events", methods=["GET"])
def get_location_events(loc_ext_id):
    loc = Location.query.filter_by(external_id=loc_ext_id).first()
    if not loc:
        return {"error": "Location not found"}, 404
    return {"location_id": loc.external_id, "events": [e.to_dict() for e in loc.events]}, 200


@api.route("/locations/<string:loc_ext_id>/resources", methods=["GET"])
def get_location_resources(loc_ext_id):
    loc = Location.query.filter_by(external_id=loc_ext_id).first()
    if not loc:
        return {"error": "Location not found"}, 404
    return {"location_id": loc.external_id, "resources": [r.to_dict() for r in loc.resources]}, 200


# ---- Resource Relationships ----
@api.route("/resources/<string:res_ext_id>/events", methods=["GET"])
def get_resource_events(res_ext_id):
    res = Resource.query.filter_by(external_id=res_ext_id).first()
    if not res:
        return {"error": "Resource not found"}, 404
    return {"resource_id": res.external_id, "events": [e.to_dict() for e in res.events]}, 200


@api.route("/resources/<string:res_ext_id>/locations", methods=["GET"])
def get_resource_locations(res_ext_id):
    res = Resource.query.filter_by(external_id=res_ext_id).first()
    if not res:
        return {"error": "Resource not found"}, 404
    return {"resource_id": res.external_id, "locations": [l.to_dict() for l in res.locations]}, 200


if __name__ == "__main__":
    with api.app_context():
        db.create_all()
    api.run(port=5000, debug=True)
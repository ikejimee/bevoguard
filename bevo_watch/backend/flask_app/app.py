import os
import sys
from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from dotenv import load_dotenv
from flask_app.utils_search import apply_search, build_highlights
from sqlalchemy import or_, func


try:
    from .query_maps import EVENTS_FILTERS, EVENTS_SORTS, LOCATIONS_FILTERS, LOCATIONS_SORTS, RESOURCES_FILTERS, RESOURCES_SORTS  # when running as a package
except ImportError:
    from query_maps import EVENTS_FILTERS, EVENTS_SORTS, LOCATIONS_FILTERS, LOCATIONS_SORTS, RESOURCES_FILTERS, RESOURCES_SORTS  # when running as a module


try:
    from .models import db, Location, Event, Resource  # when running as a package
except ImportError:
    from models import db, Location, Event, Resource   # when running as a module
    
from sqlalchemy.orm import Query, joinedload 
BASE_DIR = os.path.dirname(os.path.abspath(__file__))  # .../backend/flask_app
DB_PATH = os.path.join(BASE_DIR, "local.db")

# DATABASE HELPER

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


#api.config["SQLALCHEMY_DATABASE_URI"] = 'sqlite:///local.db'
#api.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{DB_PATH}"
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

def apply_filters(query: Query, args, filter_map: dict) -> tuple[Query, dict]:
    applied = {}
    for name, column in filter_map.items():
        value = args.get(name)
        
        if not value:
            continue 
        
        if name == "risk": # there may be multiple risks
            values = [v.strip().lower() for v in value.split(",") if v.strip()]
            filter_conditions = []
            
            # build ilike conditions for each value
            for v in values:
                filter_conditions.append(column.ilike(f"%{v}%"))
            
            if filter_conditions:
                query = query.filter(or_(*filter_conditions)) # unpacks filter conditions into or_
        elif name == "on_campus":
            # convert to boolean as the filter is originally text
            val = value.lower()
            if val in ("true", "1", "yes"):
                bool_value = True
            elif val in ("false", "0", "no"):
                bool_value = False
            else: # invalid boolean value, skip
                continue
            query = query.filter(column == bool_value)
        elif name == "status":
            query = query.filter(func.lower(column) == value.lower())
        else:
            query = query.filter(column.ilike(f"%{value}%"))
             
        applied[name] = value # record applied filter
        
    return query, applied
            

def apply_sort(query: Query, params_to_sort: str|None, sort_map: dict) -> tuple[Query, str|None]:
    # NOTE: conceptually, inside /events when sort=name
    # query = query.order_by(Event.type.asc(), Event.date_from.asc())
    
    if not params_to_sort: # no sorting requested
        return query, None
    
    order_list = []
    parts = params_to_sort.split(",")
    
    for part in parts:
        part = part.strip()
        
        if not part: # skip empty parts
            continue
        
        if part[0] == "-":
            direction = "desc"
            key = part[1:] # remove leading -
        else:
            direction = "asc"
            key = part
        
        if key in sort_map:
            columns = sort_map[key]

            if not isinstance(columns, (list, tuple)):
                if direction == "asc":
                    order_list.append(columns.asc())
                else:
                    order_list.append(columns.desc())
            else: # handles event sort by name case with multiple columns
                for col in columns:
                    if direction == "asc":
                        order_list.append(col.asc())
                    else:
                        order_list.append(col.desc())
    
    if order_list:
        query = query.order_by(*order_list)
        
    return query, params_to_sort
                
# Helper method to retrieve all distinct values for a given column
def distinct_values(column):
    """
    Returns a list of distinct values for the specified column
    Used to populate dropdown filters
    """
    rows = (db.session.query(column).filter(column.isnot(None)).distinct().order_by(column).all())
    
    return [val for (val,) in rows if str(val).strip() != ""]

def distinct_risk_values():
    """
    Special handling for Location.risk to split comma-separated risks
    and return distinct individual risk strings.
    """
    rows = (db.session.query(Location.risk).filter(Location.risk.isnot(None)).distinct().all())
    
    risk_set = set()
    for (risk_str,) in rows:
        if not risk_str:
            continue 
        parts = [part.strip() for part in risk_str.split(",") if part.strip()]
        for p in parts:
            risk_set.add(p.lower())
    
    return sorted(risk_set)
        
        

#------LOCATION--------
@api.route('/locations', methods=[  "GET"])
def get_locations():
    # Get args
    q = request.args.get("q", "")
    page, per_page = get_pagination_params()
    params_to_sort = request.args.get("sort")
    

    query = Location.query
    
    # Search
    query, fields = apply_search(query, Location, q,
        fields=["name", "risk"]
    )
    
    # Filters
    query, applied_filters = apply_filters(query, request.args, LOCATIONS_FILTERS)

    # Sorting
    query, applied_sort = apply_sort(query, params_to_sort, LOCATIONS_SORTS)
    
    # Pagination
    total_items = query.count()
    current_page_rows = apply_pagination(query, page, per_page)

    items = [l.to_dict() for l in current_page_rows]
    highlights = build_highlights(current_page_rows, q, fields)
    pagination = get_pagination_info(page, per_page, total_items)

    # Applied metadata
    applied = {"q": q}
    applied.update(applied_filters)
    if applied_sort:
        applied["sort"] = applied_sort

    return {
        "items": items,
        "pagination": pagination,
        "applied": applied,
        "highlights": highlights
    }, 200

@api.route('/locations/<int:id>', methods=["GET"])
def get_location_by_id(id):
    includes = _parse_include()

    query = Location.query
    if "events" in includes:
        query = query.options(joinedload(Location.events))
    if "resources" in includes:
        query = query.options(joinedload(Location.resources))

    location_item = query.get(id)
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
    
    # Get params
    q = request.args.get("q", "")
    page, per_page = get_pagination_params()
    params_to_sort = request.args.get("sort")
    

    query = Event.query

    # Search
    query, fields = apply_search(query, Event, q,
        fields=["type", "severity", "status"]
    )
    
    # Filters
    query, applied_filters = apply_filters(query, request.args, EVENTS_FILTERS)
    
    # Sorting
    query, applied_sort = apply_sort(query, params_to_sort, EVENTS_SORTS)

    # Pagination
    total_items = query.count()
    current_page_rows = apply_pagination(query, page, per_page)

    items = [e.to_dict() for e in current_page_rows]
    highlights = build_highlights(current_page_rows, q, fields)
    pagination = get_pagination_info(page, per_page, total_items)
    
    # Applied metadata
    applied = {"q": q}
    applied.update(applied_filters)
    if applied_sort:
        applied["sort"] = applied_sort

    return {
        "items": items,
        "pagination": pagination,
        "applied": applied,
        "highlights": highlights
    }, 200

@api.route('/events/<int:event_id>', methods=["GET"])
def get_event_by_id(event_id):
    includes = _parse_include()

    query = Event.query
    if "location" in includes:
        query = query.options(joinedload(Event.location))
    if "resources" in includes:
        query = query.options(joinedload(Event.resources))

    event_item = query.get(event_id)
    if not event_item:
        return {"error": "Event not found"}, 404

    data = event_item.to_dict()

    data["location"] = (
    event_item.location.to_dict() if event_item.location else None
    )
    if "resources" in includes:
        data["resources"] = [res.to_dict() for res in event_item.resources]

    return {"data": data}, 200




#------RESOURCE--------
@api.route('/resources', methods=["GET"])
def get_resources():
    
    # Get params
    q = request.args.get("q", "")
    page, per_page = get_pagination_params()
    params_to_sort = request.args.get("sort")

    query = Resource.query
    
    # Search
    query, fields = apply_search(query, Resource, q,
        fields=["title", "topic", "source"]
    )
    
    # Filters
    query, applied_filters = apply_filters(query, request.args, RESOURCES_FILTERS)
    
    # Sorting
    query, applied_sort = apply_sort(query, params_to_sort, RESOURCES_SORTS)

    # Pagination
    total_items = query.count()
    current_page_rows = apply_pagination(query, page, per_page)

    items = [r.to_dict() for r in current_page_rows]
    highlights = build_highlights(current_page_rows, q, fields)
    pagination = get_pagination_info(page, per_page, total_items)

    # Applied metadata
    applied = {"q": q}
    applied.update(applied_filters)
    if applied_sort:
        applied["sort"] = applied_sort

    return {
        "items": items,
        "pagination": pagination,
        "applied": applied,
        "highlights": highlights
    }, 200


@api.route('/resources/<int:id>', methods=["GET"])
def get_resource_by_id(id):
    includes = _parse_include()

    query = Resource.query
    if "events" in includes:
        query = query.options(joinedload(Resource.events))
    if "locations" in includes:
        query = query.options(joinedload(Resource.locations))

    resource_item = query.get(id)
    if not resource_item:
        return {"error": "Resource not found"}, 404

    data = resource_item.to_dict()

    if "events" in includes:
        data["events"] = [event.to_dict() for event in resource_item.events]
    if "locations" in includes:
        data["locations"] = [loc.to_dict() for loc in resource_item.locations]

    return {"data": data}, 200


# ---- Filter ----

@api.get("/filters/locations")
def get_location_filter_options():
    """
    Returns distinct values for dropdowns on the Locations page.
    - risk: distinct Location.risk strings (e.g., 'theft', 'assault')
    - on_campus: fixed boolean choices (string form) for the dropdown
    """
    risks = distinct_risk_values()
    
    return {
        "risk": risks,
        "on_campus": ["true", "false"]
    }, 200

@api.get("/filters/events")
def get_event_filter_options():
    """
    Returns distinct values for dropdowns on the Events page.
    - type: distinct Event.type values
    - status: distinct Event.status values
    """
    types = distinct_values(Event.type)
    statuses = distinct_values(Event.status)
    
    return {
        "type": types,
        "status": statuses
    }, 200
    

@api.get("/filters/resources")
def get_resource_filter_options():
    sources = distinct_values(Resource.source)
    topics = distinct_values(Resource.topic)
    
    return {
        "source": sources,
        "topic": topics
    }, 200
    


# ---- Search ----

@api.get("/search")
def global_search():
    q = request.args.get("q", "").strip()
    page, per_page = get_pagination_params()

    # ---- Search EVENTS ----
    ev_query = Event.query
    ev_query, ev_fields = apply_search(
        ev_query, Event, q,
        fields=["type", "severity", "status"]
    )
    ev_total = ev_query.count()
    ev_items_page = apply_pagination(ev_query, page, per_page)
    ev_items = [e.to_dict() for e in ev_items_page]
    ev_high = build_highlights(ev_items_page, q, ev_fields)

    # ---- Search LOCATIONS ----
    loc_query = Location.query
    loc_query, loc_fields = apply_search(
        loc_query, Location, q,
        fields=["name", "risk"]  
    )
    loc_total = loc_query.count()
    loc_items_page = apply_pagination(loc_query, page, per_page)
    loc_items = [l.to_dict() for l in loc_items_page]
    loc_high = build_highlights(loc_items_page, q, loc_fields)

    # ---- Search RESOURCES ----
    res_query = Resource.query
    res_query, res_fields = apply_search(
        res_query, Resource, q,
        fields=["title", "topic", "source"]
    )
    res_total = res_query.count()
    res_items_page = apply_pagination(res_query, page, per_page)
    res_items = [r.to_dict() for r in res_items_page]
    res_high = build_highlights(res_items_page, q, res_fields)

    return {
        "sections": {
            "events": {
                "items": ev_items,
                "total_items": ev_total,
                "total_pages": (ev_total + per_page - 1) // per_page,
                "highlights": ev_high
            },
            "locations": {
                "items": loc_items,
                "total_items": loc_total,
                "total_pages": (loc_total + per_page - 1) // per_page,
                "highlights": loc_high
            },
            "resources": {
                "items": res_items,
                "total_items": res_total,
                "total_pages": (res_total + per_page - 1) // per_page,
                "highlights": res_high
            }
        },
        "applied": {
            "q": q,
            "page": page,
            "per_page": per_page
        }
    }, 200


# ---------- RELATIONSHIP ENDPOINTS ----------

# ---- Event Relationships ----
@api.route("/events/<int:event_id>/locations", methods=["GET"])
def get_event_locations(event_id):
    event = Event.query.options(joinedload(Event.location)).get(event_id)
    if not event:
        return {"error": "Event not found"}, 404
    return {"event_id": event.id, "location": event.location.to_dict() if event.location else None}, 200


@api.route("/events/<int:event_id>/resources", methods=["GET"])
def get_event_resources(event_id):
    event = Event.query.options(joinedload(Event.resources)).get(event_id)
    if not event:
        return {"error": "Event not found"}, 404
    return {"event_id": event.id, "resources": [r.to_dict() for r in event.resources]}, 200


# ---- Location Relationships ----
@api.route("/locations/<int:loc_id>/events", methods=["GET"])
def get_location_events(loc_id):
    loc = Location.query.options(joinedload(Location.events)).get(loc_id)
    if not loc:
        return {"error": "Location not found"}, 404
    return {"location_id": loc.id, "events": [e.to_dict() for e in loc.events]}, 200


@api.route("/locations/<int:loc_id>/resources", methods=["GET"])
def get_location_resources(loc_id):
    loc = Location.query.options(joinedload(Location.resources)).get(loc_id)
    if not loc:
        return {"error": "Location not found"}, 404
    return {"location_id": loc.id, "resources": [r.to_dict() for r in loc.resources]}, 200


# ---- Resource Relationships ----
@api.route("/resources/<int:res_id>/events", methods=["GET"])
def get_resource_events(res_id):
    res = Resource.query.options(joinedload(Resource.events)).get(res_id)
    if not res:
        return {"error": "Resource not found"}, 404
    return {"resource_id": res.id, "events": [e.to_dict() for e in res.events]}, 200

@api.route("/resources/<int:res_id>/locations", methods=["GET"])
def get_resource_locations(res_id):
    res = Resource.query.options(joinedload(Resource.locations)).get(res_id)
    if not res:
        return {"error": "Resource not found"}, 404
    return {"resource_id": res.id, "locations": [l.to_dict() for l in res.locations]}, 200

if __name__ == "__main__":
    with api.app_context():
        db.create_all()
    api.run(port=5000, debug=True)
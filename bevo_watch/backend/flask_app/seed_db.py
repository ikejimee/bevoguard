import json
from datetime import datetime
from flask_app.app import api, db
from models import (
    Resource, Event, Location,
    link_event_to_location,
    link_resource_to_event,
    link_resource_to_location 
)
import re



import os
DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
def load_json(filename):
    filepath = os.path.join(DATA_DIR, filename)
    with open(filepath, "r") as f:
        return json.load(f)

def extract_keywords(text):
    if not text:
        return []
    words = re.findall(r"[a-zA-Z]+", text.lower())
    return words

def seed_resources():
    print("Inserting resources...")
    resources = load_json("resources.json")
    for r in resources:
        published = r.get("published")
        last_updated = r.get("last_updated")
        resource = Resource(
            external_id=r["id"],
            title=r["title"],
            topic=r.get("topic"),
            source=r.get("source"),
            type=r.get("type"),
            published=datetime.fromisoformat(published.replace("Z", "")) if published else None,
            last_updated=datetime.fromisoformat(last_updated.replace("Z", "")) if last_updated else None,
            page=r.get("page"),
            per_page=r.get("per_page")
        )
        resource.keywords = extract_keywords(resource.title)
        db.session.add(resource)
    db.session.commit()
    print(f"Inserted {len(resources)} resources")
def seed_locations():
    print("Inserting locations...")
    locations = load_json("locations.json")
    for l in locations:
        location = Location(
            external_id=l["id"],
            name=l["name"],
            city=l.get("city"),
            limit=l.get("limit"),
            safety_score=l.get("safety_score"),
            type=l.get("type"),
            risk=l.get("risk"),
            latitude=l.get("latitude"),
            longitude=l.get("longitude"),
            page=l.get("page"),
            per_page=l.get("per_page")
        )
        db.session.add(location)
    db.session.commit()
    print(f"Inserted {len(locations)} locations")
def seed_events():
    print("Inserting events...")
    events = load_json("events.json")
    def parse_date(d):
        if not d:
            return None
        try:
            return datetime.fromisoformat(d.replace("Z", ""))
        except ValueError:
            try:
                return datetime.strptime(d, "%m/%d/%Y  %H:%M")
            except Exception:
                return datetime.now()
    for e in events:
        df = parse_date(e.get("date_from"))
        dt = parse_date(e.get("date_to"))
        event = Event(
            external_id=e["id"], 
            type=e.get("type"),
            severity=map_severity(e.get("severity")),
            status=map_status(e.get("status")),
            date_from=df,
            date_to=dt,
            page=e.get("page"),
            per_page=e.get("per_page")
        )

        loc_ext_id = e.get("location_id")  # e.g., "loc_8"
        if loc_ext_id:
            loc = Location.query.filter_by(external_id=loc_ext_id).first()
            if loc:
                link_event_to_location(event, loc)
        db.session.add(event)
    db.session.commit()
    print(f"Inserted {len(events)} events and linked them to locations")
     
def link_resources_to_events_and_locations():
    print("Linking resources to events & locations...")

    resources = Resource.query.all()
    events = Event.query.all()
    locations = Location.query.all()

    # Create lookup maps
    events_by_type = {
        "crime": [e for e in events if e.type == "crime"],
        "weather": [e for e in events if e.type == "weather"],
        "traffic": [e for e in events if e.type == "traffic"]
    }

    for resource in resources:
        # --- 1) Match resource to events by topic ---
        if resource.topic in events_by_type:
            for event in events_by_type[resource.topic]:
                link_resource_to_event(resource, event)

                # Also link resource to all locations of that event
                for loc in event.locations:
                    link_resource_to_location(resource, loc)

        # --- 2) Match resource to locations by keyword overlap with risk text ---
        keywords = set((resource.keywords or []) + ([resource.topic] if resource.topic else []))

        for loc in locations:
            risk_words = set(extract_keywords(loc.risk or ""))
            if keywords & risk_words:
                link_resource_to_location(resource, loc)

    db.session.commit()
    print("Completed: Resource ↔ Event ↔ Location linking.")

def map_severity(value):
    if isinstance(value, (int, float, str)) and str(value).isdigit():
        level = int(value)
        if level <= 1:
            return "very low"
        elif level == 2:
            return "low"
        elif level == 3:
            return "medium"
        elif level == 4:
            return "high"
        else:
            return "severe"
    return value or "low"        

def map_status(value):
    if not value:
        return "active"
    v = str(value).lower().strip()
    if v in ["o", "open"]:
        return "active"
    elif v in ["c", "closed", "complete", "resolved"]:
        return "resolved"
    elif v in ["n", "null", "none", ""]:
        return "resolved"  # treat 'n' as resolved/inactive
    else:
        return "active"


if __name__ == "__main__":
    with api.app_context():
        print("\n Seeding database from scraped JSON data...\n")
        db.drop_all()
        db.create_all()
        seed_resources()
        seed_locations()
        seed_events()
        link_resources_to_events_and_locations()
        print("\nDatabase successfully seeded with full relationships!")
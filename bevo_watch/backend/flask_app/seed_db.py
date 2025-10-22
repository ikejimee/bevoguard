import json
from datetime import datetime
from .app import api, db
from .models import Resource, Event, Location
import os
DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
def load_json(filename):
    filepath = os.path.join(DATA_DIR, filename)
    with open(filepath, "r") as f:
        return json.load(f)
def seed_resources():
    print("Inserting resources...")
    resources = load_json("resources.json")
    for r in resources:
        published = r.get("published")
        last_updated = r.get("last_updated")
        resource = Resource(
            title=r["title"],
            topic=r.get("topic"),
            source=r.get("source"),
            type=r.get("type"),
            published=datetime.fromisoformat(published.replace("Z", "")) if published else None,
            last_updated=datetime.fromisoformat(last_updated.replace("Z", "")) if last_updated else None,
            page=r.get("page"),
            per_page=r.get("per_page")
        )
        db.session.add(resource)
    db.session.commit()
    print(f"Inserted {len(resources)} resources")
def seed_locations():
    print("Inserting locations...")
    locations = load_json("locations.json")
    for l in locations:
        location = Location(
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
        e.pop("location_id", None) # Remove location_id if exists
        event = Event(
            type=e.get("type"),
            severity=map_severity(e.get("severity")),
            status=map_status(e.get("status")),
            date_from=df,
            date_to=dt,
            page=e.get("page"),
            per_page=e.get("per_page")
        )
        # Try to match with a location based on naming similarity
        possible_location = None
        if "loc_" in e.get("id", ""):
            possible_location = Location.query.filter(
                Location.name.ilike(f"%{e.get('id').replace('event_', '').strip()}%")
            ).first()
        if not possible_location:
            possible_location = Location.query.first()  # fallback
        if possible_location:
            event.locations.append(possible_location)
        db.session.add(event)
    db.session.commit()
    print(f"Inserted {len(events)} events and linked them to locations")
def link_resources_to_events():
    print("Linking resources to events for demo...")
    events = Event.query.all()
    resources = Resource.query.all()
    if events and resources:
        for e in events:
            for r in resources[:2]:  # Link first 2 resources to each event
                if r not in e.resources:
                    e.resources.append(r)
        db.session.commit()
        print(f"Linked {len(resources[:2])} resources to {len(events)} events")
        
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
        db.create_all()
        seed_resources()
        seed_locations()
        seed_events()
        link_resources_to_events()
        print("\nDatabase successfully seeded with full relationships!")
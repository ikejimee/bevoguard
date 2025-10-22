import json
from datetime import datetime
from app import api, db
from models import Resource, Event, Location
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
    for e in events:
        date_from = e.get("date_from")
        date_to = e.get("date_to")
        # Handle inconsistent date formats safely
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
        df = parse_date(date_from)
        dt = parse_date(date_to)
        event = Event(
            type=e.get("type"),
            severity=str(e.get("severity")),
            status=e.get("status"),
            location_id=e.get("location_id"),
            date_from=df,
            date_to=dt,
            page=e.get("page"),
            per_page=e.get("per_page")
        )
        loc = Location.query.filter(
            (Location.name.ilike(f"%{e.get('location_id', '')}%")) |
            (Location.id == e.get("location_id"))
        ).first()
        if loc:
            event.locations.append(loc)
        db.session.add(event)
    db.session.commit()
    print(f"Inserted {len(events)} events and linked to matching locations")
def link_resources_to_events():
    print("Linking resources to events for demo...")
    events = Event.query.all()
    resources = Resource.query.all()
    if events and resources:
        for e in events:
            e.resources.extend(resources[:2])  # link first 2 resources to each event
        db.session.commit()
        print(f"Linked {len(resources[:2])} resources to {len(events)} events")
if __name__ == "__main__":
    with api.app_context():
        print("\n Seeding database from scraped JSON data...\n")
        db.create_all()
        seed_resources()
        seed_locations()
        seed_events()
        link_resources_to_events()
        print("\nDatabase successfully seeded with full relationships!")
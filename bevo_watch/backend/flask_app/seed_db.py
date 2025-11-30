import json
from datetime import datetime
from flask_app.app import api, db
from flask_app.models import (
    Resource, Event, Location,
    link_event_to_location,
    link_resource_to_event,
    link_resource_to_location,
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
    resources = load_json("resources1.json")

    for r in resources:
        published = r.get("published")
        if published:
            try:
                published_dt = datetime.fromisoformat(published.replace("Z", ""))
            except ValueError:
                published_dt = datetime.strptime(published, "%Y-%m-%d %H:%M:%S")
        else:
            published_dt = None

        # DIRECTLY use JSON "keyword"
        raw_topic = r.get("keyword", "")

        resource = Resource(
            title=r["title"],
            topic=raw_topic,             # ← THIS is now your category (crime, burglary, etc.)
            source=r.get("source"),
            description=r.get("description"),
            published=published_dt,
            page=r.get("page"),
            per_page=r.get("per_page"),
            # If you have these in your model add them too:
            # link=r.get("link"),
            # image=r.get("image"),
        )

        # keywords = all words from title + the topic/keyword
        combined_text = f"{resource.title} {raw_topic}"
        resource.keywords = extract_keywords(combined_text)

        db.session.add(resource)

    db.session.commit()
    print(f"Inserted {len(resources)} resources")


def seed_locations():
    print("Inserting locations...")
    locations = load_json("locations1.json")

    for i, l in enumerate(locations, start=1):
        loc_id_str = l["id"]
        loc_num = None
        if isinstance(loc_id_str, str) and loc_id_str.startswith("loc_"):
            try:
                loc_num = int(loc_id_str.replace("loc_", ""))
            except ValueError:
                loc_num = 1000 + i
        else:
            loc_num = loc_id_str  # already an int

        risk_value = ", ".join(l["risk"]) if isinstance(l.get("risk"), list) else l.get("risk")

        location = Location(
            id=loc_num,
            name=l["name"],
            safety_score=l.get("safetyScore"),   # ✅ camelCase
            on_campus=l.get("isOnCampus"),       # ✅ camelCase
            crime_rate=l.get("crimeRate"),       # ✅ camelCase
            limit=l.get("limit"),
            page=l.get("page"),
            per_page=l.get("per_page"),
            risk=risk_value,
        )

        db.session.add(location)

    db.session.commit()
    print(f"Inserted {len(locations)} locations")

def seed_events():
    print("Inserting events...")
    events = load_json("events1.json")

    def parse_date(d):
        if not d:
            return None
        try:
            return datetime.fromisoformat(d.replace("Z", "")).date()
        except Exception:
            try:
                return datetime.strptime(d, "%m/%d/%Y").date()
            except Exception:
                return None

    def parse_time(t):
        if not t:
            return None
        for fmt in ("%H:%M", "%H%M"):
            try:
                return datetime.strptime(t, fmt).time()
            except ValueError:
                continue
        return None

    for e in events:
        event = Event(
        type=e.get("crime_type"),                    # <-- FIXED
        severity=map_severity(e.get("severity")),
        status=map_status(e.get("status")),

        date=parse_date(e.get("occur_date")),        # <-- FIXED
        time=parse_time(e.get("occur_time")),        # <-- FIXED

        report_date=parse_date(e.get("report_date")),
        report_time=parse_time(e.get("report_time")),

        page=e.get("page"),
        per_page=e.get("per_page")
    )

        # Link event → location
        loc_id = e.get("location_id")
        if isinstance(loc_id, str) and loc_id.startswith("loc_"):
            loc_id = int(loc_id.replace("loc_", ""))
        if loc_id:
            loc = Location.query.get(loc_id)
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

    def norm(s):
        return (s or "").lower().strip()

    for resource in resources:
        topic = norm(resource.topic)

        # 1) Link resources to events if event.type appears IN the topic text
        for event in events:
            if norm(event.type) in topic:
                link_resource_to_event(resource, event)

                # also inherit all event→location links
                for loc in event.locations:
                    link_resource_to_location(resource, loc)

        # 2) Link resource to locations by risk keyword overlap
        keywords = set((resource.keywords or []) + ([topic] if topic else []))
        for loc in locations:
            loc_words = set(extract_keywords(loc.risk or ""))
            if keywords & loc_words:
                link_resource_to_location(resource, loc)
        """
        for event in events: 
            for loc in event.locations:
                if event not in loc.events:
                    link_event_to_location(event, loc)
        """
    db.session.commit()
    print("Completed: Resource ↔ Event ↔ Location links built successfully.")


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
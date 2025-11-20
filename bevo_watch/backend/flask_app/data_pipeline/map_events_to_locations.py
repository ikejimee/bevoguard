# link_events_to_locations.py
import json
from generate_locations import generate_locations

INPUT = "../data/utpd_events.json"
OUTPUT = "../data/events_linked.json"

def link_events():
    print("Linking events to locations...")
    street_to_id = generate_locations()

    with open(INPUT) as f:
        events = json.load(f)

    for e in events:
        street = (e.get("street") or "").strip()
        e["location_id"] = street_to_id.get(street)

    with open(OUTPUT, "w") as f:
        json.dump(events, f, indent=4)

    print("Created events_linked.json (FINAL EVENTS FILE).")

if __name__ == "__main__":
    link_events()

# combine_events.py
import json

def combine():
    with open("../data/eventsutpd.json") as f:
        utpd = json.load(f)

    # convert UTPD "street" → "location"
    for ev in utpd:
        if "street" in ev:
            ev["location"] = ev["street"]
            del ev["street"]
        ev["source"] = "UTPD"

    with open("../data/events_apd_normalized.json") as f:
        apd = json.load(f)

    combined = utpd + apd

    with open("../data/events1.json", "w") as f:
        json.dump(combined, f, indent=4)

    print(f"Generated events1.json with {len(combined)} events")

if __name__ == "__main__":
    combine()

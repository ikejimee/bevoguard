# generate_locations.py
import json
import sys, os

# Import utils from flask_app/
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from utils import calc_severity_score, calc_safety_score

INPUT = "../data/utpd_events.json"
OUTPUT = "../data/locations1.json"

POPULATION_ESTIMATE = 800   # adjust if needed


def generate_locations():
    print("Generating locations from UTPD streets...")

    with open(INPUT) as f:
        events = json.load(f)

    street_to_id = {}
    locations = []
    crime_map = {}
    id_counter = 1

    # Group crimes by street
    for e in events:
        street = (e.get("street") or "").strip()
        if not street:
            continue
        crime_map.setdefault(street, []).append(e["crime_type"])

    # Build location objects
    for street, crimes in crime_map.items():
        street_to_id[street] = id_counter

        num_crimes = len(crimes)
        severity_score = calc_severity_score(crimes)
        safety_score = calc_safety_score(
            num_crimes, severity_score, POPULATION_ESTIMATE
        )

        locations.append({
            "id": id_counter,
            "name": street,
            "locationType": "street",
            "crimeFrequency": num_crimes,
            "severityScore": severity_score,
            "safetyScore": safety_score,
            "media": []
        })

        id_counter += 1

    with open(OUTPUT, "w") as f:
        json.dump(locations, f, indent=4)

    print(f"Created {len(locations)} street locations → locations.json")
    return street_to_id


if __name__ == "__main__":
    generate_locations()

# generate_locations.py
import json
import sys, os
from collections import Counter

# Import utils from flask_app
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from utils import calc_severity_score, calc_safety_score

INPUT = "../data/utpd_events.json"
OUTPUT = "../data/locations1.json"

POPULATION_ESTIMATE = 800

# -------------------------------------------------
# RISK LABEL (short)
# -------------------------------------------------
def short_risk_label(crime_type: str):
    c = crime_type.lower()

    if "intox" in c:
        return "Intoxication"
    if "theft" in c:
        return "Theft"
    if "trespass" in c:
        return "Trespass"
    if "assault" in c:
        return "Assault"
    if "burglary" in c:
        return "Burglary"
    if "harass" in c:
        return "Harassment"
    if "drug" in c:
        return "Drugs"
    if "disorderly" in c:
        return "Disorderly Conduct"

    # fallback: first word
    return crime_type.split()[0].capitalize()


# -------------------------------------------------
# IS LOCATION ON CAMPUS?
# -------------------------------------------------
def is_on_campus(name: str) -> bool:
    s = name.upper()

    campus_keywords = [
        "HALL", "CENTER", "LIBRARY", "GYM", "UNION",
        "PCL", "SSB", "SAC", "JESTER", "KINSOLVING",
        "SAN JACINTO", "WELCH", "GREGORY", "TOWER",
        "EAST MALL", "WEST MALL", "SPEEDWAY",
        "UNIVERSITY", "CAMPUS", "LOT", "GARAGE"
    ]

    if any(k in s for k in campus_keywords):
        return True

    off_keywords = ["RIO", "NUECES", "GUADALUPE", "24TH", "25TH", "26TH", "WEST"]
    if any(k in s for k in off_keywords):
        return False

    # default
    return True


# -------------------------------------------------
# MAIN GENERATION
# -------------------------------------------------
def generate_locations():
    print("Generating locations from UTPD streets...")

    with open(INPUT) as f:
        events = json.load(f)

    crime_map = {}
    id_counter = 1
    locations = []

    # group events by street
    for e in events:
        street = (e.get("street") or "").strip()
        if not street:
            continue
        crime_map.setdefault(street, []).append(e["crime_type"])

    # build locations
    for street, crimes in crime_map.items():
        num_crimes = len(crimes)
        severity = calc_severity_score(crimes)
        safety = calc_safety_score(num_crimes, severity, POPULATION_ESTIMATE)

        # Most common crime => risk label
        common = Counter(crimes).most_common(1)[0][0]
        risk = short_risk_label(common)

        locations.append({
            "id": id_counter,
            "name": street,
            "crimeFrequency": num_crimes,
            "severityScore": severity,
            "safetyScore": safety,
            "risk": risk,
            "isOnCampus": is_on_campus(street),
            "media": []
        })

        id_counter += 1

    with open(OUTPUT, "w") as f:
        json.dump(locations, f, indent=4)

    print(f"Created {len(locations)} locations → locations.json")


if __name__ == "__main__":
    generate_locations()

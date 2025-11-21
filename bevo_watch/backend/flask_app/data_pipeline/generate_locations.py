# generate_locations.py
import json
import sys, os
from collections import Counter

# Import utils from flask_app
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from utils import calc_severity_score, calc_safety_score

INPUT = "../data/events1.json"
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

    return True


# -------------------------------------------------
# MAIN GENERATION (DEDUP + MULTIPLE RISKS)
# -------------------------------------------------
def generate_locations():
    print("Generating deduplicated locations with risk lists...")

    with open(INPUT) as f:
        events = json.load(f)

    # Map street -> list of crime types
    crime_map = {}

    for e in events:
        street = (e.get("street") or e.get("location") or "").strip()
        if not street:
            continue

        crime_map.setdefault(street, []).append(e["crime_type"])

    locations = []
    id_counter = 1

    for street, crimes in crime_map.items():
        num_crimes = len(crimes)

        # severity calculation based on ALL crimes
        severity = calc_severity_score(crimes)

        # safety score using total frequency + severity
        safety = calc_safety_score(num_crimes, severity, POPULATION_ESTIMATE)

        # NEW: risk becomes a list of all unique short labels
        unique_short_labels = sorted({short_risk_label(c) for c in crimes})

        locations.append({
            "id": id_counter,
            "name": street,
            "crimeFrequency": num_crimes,
            "safetyScore": safety,
            "risk": unique_short_labels,   # ← LIST NOW
            "isOnCampus": is_on_campus(street),
            "media": []
        })

        id_counter += 1

    with open(OUTPUT, "w") as f:
        json.dump(locations, f, indent=4)

    print(f"Created {len(locations)} deduplicated locations → {OUTPUT}")


if __name__ == "__main__":
    generate_locations()

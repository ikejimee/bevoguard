# fetch_events.py

import requests
import json

API_KEY = "YOUR_CRIMEOMETER_API_KEY"

url = "https://api.crimeometer.com/v1/incidents/raw-data"

headers = {
    "Content-Type": "application/json",
    "x-api-key": API_KEY
}

params = {
    "lat": 30.2849,     # UT Austin center
    "lon": -97.7341,
    "distance": "1mi",
    "datetime_ini": "2024-01-01T00:00:00",
    "datetime_end": "2024-12-31T23:59:59"
}

response = requests.get(
    url,
    headers=headers,
    params=params
)

data = response.json()

# OPTIONAL: Extract only what you need, transform to your model
events = []
for incident in data.get("incidents", []):
    events.append({
        "id": incident.get("incident_id"),
        "location": incident.get("address"),
        "datetime": incident.get("incident_datetime"),
        "crimeType": incident.get("incident_offense"),
        "caseStatus": incident.get("incident_status"),
        "severity": "unknown",
        "reportedBy": "crimeometer",
        "description": incident.get("incident_offense_detail"),
        "media": []
    })

# Save into your backend data folder
with open("data/events1.json", "w") as f:
    json.dump(events, f, indent=4)

print("Saved", len(events), "events into events.json")

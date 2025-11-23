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

events = []
for incident in data.get("incidents", []):
    
    dt_raw = incident.get("incident_datetime")
    try:
        dt = datetime.fromisoformat(dt_raw.replace("Z", ""))
        date = dt.date().isoformat()
        time = dt.time().isoformat(timespec="minutes")
    except:
        date = None
        time = None

    report_dt_raw = incident.get("incident_report_datetime", dt_raw)
    try:
        rdt = datetime.fromisoformat(report_dt_raw.replace("Z", ""))
        report_date = rdt.date().isoformat()
        report_time = rdt.time().isoformat(timespec="minutes")
    except:
        report_date = None
        report_time = None

    status_raw = (incident.get("incident_status") or "").lower()

    if "progress" in status_raw or "active" in status_raw:
        status = "active"
    else:
        status = "resolved"

    events.append({
        "type": incident.get("incident_offense"),
        "severity": "medium",
        "status": status,
        "date": date,
        "time": time,
        "report_date": report_date,
        "report_time": report_time
    })

with open("data/events1.json", "w") as f:
    json.dump(events, f, indent=4)

print("Saved", len(events), "events into events.json")

# fetch_austin_pd.py
import requests
import json

URL = "https://data.austintexas.gov/resource/fdj4-gpfu.json?$limit=5000"

def fetch_austin_pd():
    print("Fetching Austin PD Crime Reports (fdj4-gpfu)...")
    r = requests.get(URL)
    data = r.json()
    
    events = []
    
    for row in data:
        
        block = row.get("address") or row.get("location") or row.get("hundred_block")
        
        event = {
            "incident_number": row.get("incident_report_number"),
            "crime_type": row.get("crime_type"),
            "occ_date_time": row.get("occ_date_time"),
            "raw_block": block,             # key field
            "district": row.get("district"),
            "sector": row.get("sector"),
            "council_district": row.get("council_district"),
            "clearance_status": row.get("clearance_status"),
            "description": row.get("crime_type"),
            "severity": "unknown"
        }
        
        events.append(event)

    with open("../data/events_raw.json", "w") as f:
        json.dump(events, f, indent=4)
    
    print(f"Saved {len(events)} raw events.")

if __name__ == "__main__":
    fetch_austin_pd()

import requests
import json
import os
from datetime import datetime
from utils import calc_crime_severity, calc_safety_score

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")

def fetch_gitlab_stats(project_id="74742654", token=None):
    headers = {"Accept": "application/json"}
    if token:
        headers["PRIVATE-TOKEN"] = token

    members = {
        "Daniel Nguyen": {"username": "danieln.guyen", "gitlabAuthor": "Daniel Nguyen", "commits": 0, "issues": 0},
        "Bethany Aung": {"username": "bethany.aung", "gitlabAuthor": "Bethany", "commits": 0, "issues": 0},
        "Seher Taneja": {"username": "seher.taneja", "gitlabAuthor": "Seher Taneja", "commits": 0, "issues": 0},
        "Gautham Saravanan": {"username": "gautham.saravanan", "gitlabAuthor": "Gautham", "commits": 0, "issues": 0},
    }

    commits_url = f"https://gitlab.com/api/v4/projects/{project_id}/repository/commits?per_page=100"
    commits = requests.get(commits_url, headers=headers).json()
    for commit in commits:
        author = commit.get("author_name", "").lower()
        for name in members:
            if author in (members[name]["gitlabAuthor"].lower(), members[name]["username"].lower()):
                members[name]["commits"] += 1

    issues_url = f"https://gitlab.com/api/v4/projects/{project_id}/issues?per_page=100"
    issues = requests.get(issues_url, headers=headers).json()
    for issue in issues:
        author = issue.get("author", {}).get("username", "").lower()
        for name in members:
            if author == members[name]["username"].lower():
                members[name]["issues"] += 1

    return members


def fetch_austin_events(limit=1000):
    """Fetch Austin crime data and compute event severity."""
    base_url = "https://data.austintexas.gov/resource/fdj4-gpfu.json"
    url = f"{base_url}?$limit={limit}&$order=occ_date_time DESC"

    response = requests.get(url)
    response.raise_for_status()
    data = response.json()

    events = []
    for i, d in enumerate(data, start=1):
        event_type = d.get("crime_type", "crime")
        severity_score = calc_crime_severity(event_type)

        location_id = f"loc_{d.get('council_district', '000')}"
        status = d.get("clearance_status", "resolved").lower()
        date_from = d.get("occ_date_time", datetime.now().isoformat())
        date_to = d.get("rep_date_time", datetime.now().isoformat())

        events.append({
            "id": f"event_{i:03d}",
            "type": "crime",
            "severity": severity_score,
            "status": status,
            "location_id": location_id,
            "date_from": date_from,
            "date_to": date_to,
            "page": 1,
            "per_page": 20
        })

    save_json("events.json", events)
    print(f"✅ Saved {len(events)} events with calculated severity.")
    return events


def fetch_locations():
    """Aggregate events by district to compute safety_score per location."""
    url = "https://data.austintexas.gov/resource/fdj4-gpfu.json?$limit=1000"
    response = requests.get(url)
    response.raise_for_status()
    data = response.json()

    locations = {}
    for d in data:
        district = d.get("council_district", "Unknown")
        name = d.get("location_description", f"District {district}")
        crime_type = d.get("crime_type", "Unknown")

        # ✅ Extract latitude and longitude correctly
        lat = None
        lng = None

        # Case 1: top-level keys
        if "latitude" in d and "longitude" in d:
            lat = d["latitude"]
            lng = d["longitude"]
        # Case 2: nested in 'location' field
        elif "location" in d and isinstance(d["location"], dict):
            lat = d["location"].get("latitude")
            lng = d["location"].get("longitude")

        # Fallback defaults if missing
        try:
            lat = float(lat) if lat else 30.267
            lng = float(lng) if lng else -97.743
        except ValueError:
            lat, lng = 30.267, -97.743

        # Compute safety metrics
        severity = calc_crime_severity(crime_type)
        population = 1000
        safety_score = calc_safety_score(1, severity, population)

        if district not in locations:
            locations[district] = {
                "id": f"loc_{district or '000'}",
                "name": name,
                "city": "Austin",
                "limit": 20,
                "safety_score": 0,
                "type": "neighbourhood",
                "risk": crime_type.lower(),
                "latitude": lat,
                "longitude": lng,
                "page": 1,
                "per_page": 20,
                "_count": 0
            }

        loc = locations[district]
        loc["_count"] += 1
        loc["safety_score"] = (loc["safety_score"] * (loc["_count"] - 1) + safety_score) / loc["_count"]

    for loc in locations.values():
        del loc["_count"]

    save_json("locations.json", list(locations.values()))
    print(f"✅ Saved {len(locations)} locations with calc_safety_score().")
    return list(locations.values())


def fetch_resources():
    resources = [
        {
            "id": "res_001",
            "title": "How to Stay Safe in Low-Light Areas",
            "topic": "robbery_prevention",
            "source": "Ready.gov",
            "type": "guide",
            "published": "2025-09-03T00:00:00Z",
            "last_updated": "2025-09-03T22:59:59Z",
            "page": 1,
            "per_page": 20
        },
        {
            "id": "res_002",
            "title": "Flood Safety Checklist",
            "topic": "flood_prevention",
            "source": "Ready.gov",
            "type": "checklist",
            "published": "2025-09-02T00:00:00Z",
            "last_updated": "2025-09-02T22:59:59Z",
            "page": 1,
            "per_page": 20
        },
        {
            "id": "res_003",
            "title": "Fire Evacuation Guide",
            "topic": "fire_safety",
            "source": "FEMA",
            "type": "guide",
            "published": "2025-09-01T00:00:00Z",
            "last_updated": "2025-09-01T22:59:59Z",
            "page": 1,
            "per_page": 20
        }
    ]

    save_json("resources.json", resources)
    print(f"✅ Saved {len(resources)} resources")
    return resources


def save_json(filename, data):
    os.makedirs(DATA_DIR, exist_ok=True)
    filepath = os.path.join(DATA_DIR, filename)
    with open(filepath, "w") as f:
        json.dump(data, f, indent=2)
    print(f"💾 Saved {filename} ({len(data)} records)")


if __name__ == "__main__":
    print("🚀 Starting data scraping...\n")
    fetch_locations()
    fetch_austin_events()
    fetch_resources()
    print("\n✅ All model data saved into /data/")

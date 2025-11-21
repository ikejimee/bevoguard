# normalize_austin_pd.py
import json
import re
from datetime import datetime

def normalize_address(addr):
    if not addr:
        return None
    
    addr = addr.upper().strip()
    
    # Convert "2300 BLOCK GUADALUPE" → "2300 GUADALUPE"
    addr = re.sub(r'(\d{3,5}) BLOCK ', r'\1 ', addr)
    addr = addr.replace(" BLOCK OF ", " ")

    return addr

def split_datetime(dt):
    """
    Converts '12/31/2024 22:07' → ('12/31/2024', '2207')
    """
    if not dt:
        return None, None

    try:
        dt = dt.replace("  ", " ")  # remove double spaces
        d, t = dt.split(" ")
        t = t.replace(":", "")  # remove colon
        return d, t
    except:
        return None, None

def derive_severity(crime_type):
    if not crime_type:
        return 1
    ct = crime_type.upper()
    if "ASSAULT" in ct or "ROBBERY" in ct or "HOMICIDE" in ct:
        return 3
    if "THEFT" in ct or "BURGLARY" in ct:
        return 2
    return 1  # default low severity

def normalize():
    with open("../data/austin_pd_events.json") as f:
        raw = json.load(f)

    normalized = []

    for e in raw:
        addr = normalize_address(
            e.get("raw_block") or
            e.get("address") or
            e.get("location") or
            e.get("hundred_block")
        )

        report_date, report_time = split_datetime(e.get("occ_date_time"))
        occur_date, occur_time = report_date, report_time  # APD doesn't give both

        severity = derive_severity(e.get("crime_type"))

        normalized.append({
            "incident_number": e.get("incident_number") or e.get("incident_report_number"),
            "crime_type": e.get("crime_type"),
            "report_date": report_date,
            "report_time": report_time,
            "location": addr,
            "occur_date": occur_date,
            "occur_time": occur_time,
            "disposition": e.get("clearance_status") or "UNK",
            "severity": severity
        })

    with open("../data/events_apd_normalized.json", "w") as f:
        json.dump(normalized, f, indent=4)

    print("APD normalized → UTPD format complete.")

if __name__ == "__main__":
    normalize()

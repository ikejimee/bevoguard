# parse_utpd_pdf.py
import pdfplumber
import json
import re
import sys, os

# add flask_app to import path
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from utils import calc_crime_severity

PDF_PATH = "crimelog_20251119.pdf"
OUTPUT = "../data/utpd_events.json"

PATTERN = re.compile(
    r"^(\d+)\s+(.*?)\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{2,4})\s+(.+)$"
)

def parse_utpd():
    print("Reading UTPD log PDF...")
    events = []

    with pdfplumber.open(PDF_PATH) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if not text:
                continue

            for line in text.split("\n"):
                m = PATTERN.match(line.strip())
                if m:
                    incident_id = m.group(1)
                    offense = m.group(2)
                    date = m.group(3)
                    hour = m.group(4)
                    street = m.group(5)

                    events.append({
                        "incident_number": incident_id,
                        "crime_type": offense,
                        "report_date": date,
                        "report_time": hour,
                        "street": street.strip(),
                        "description": offense,
                        "severity": calc_crime_severity(offense)
                    })

    with open(OUTPUT, "w") as f:
        json.dump(events, f, indent=4)

    print(f"Extracted {len(events)} UTPD events → utpd_events.json")

if __name__ == "__main__":
    parse_utpd()

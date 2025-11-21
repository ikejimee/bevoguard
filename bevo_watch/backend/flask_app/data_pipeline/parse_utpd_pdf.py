# parse_utpd_pdf.py
import pdfplumber
import json
import re
import sys, os

sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from utils import calc_crime_severity

PDF_PATH = "crimelog_20251119.pdf"
OUTPUT = "../data/events1.json"

# Correct pattern for actual UTPD log format
PATTERN = re.compile(
    r"^(\d+)\s+1\s+(.+?)\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{3,4})\s+(\d+)\s+(.+?)\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{3,4})\s+([A-Z]{2,4})$"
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
                    inci_id = m.group(1)
                    offense = m.group(2).strip()
                    report_date = m.group(3)
                    report_time = m.group(4)
                    street_num = m.group(5)
                    street_name = m.group(6).strip()
                    occ_date = m.group(7)
                    occ_time = m.group(8)
                    status = m.group(9)

                    full_street = f"{street_num} {street_name}"

                    events.append({
                        "incident_number": inci_id,
                        "crime_type": offense,
                        "report_date": report_date,
                        "report_time": report_time,
                        "location": full_street,
                        "occur_date": occ_date,
                        "occur_time": occ_time,
                        "disposition": status,
                        "severity": calc_crime_severity(offense)
                    })

    with open(OUTPUT, "w") as f:
        json.dump(events, f, indent=4)

    print(f"Extracted {len(events)} UTPD events → utpd_events.json")

if __name__ == "__main__":
    parse_utpd()

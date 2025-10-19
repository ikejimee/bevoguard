import re
import os
import json

def _normalize(label: str):
    """
    Normalise crime labels through lowercase, stripping spacing, consistent punctuation, etc.
    """
    label = label.replace("-", " ").replace("/", " ")
    return re.sub(r'[^a-z\s]', '', label.lower().strip())

with open(os.path.join(os.path.dirname(__file__), "all_crime_types.json"), "r") as f:
    CRIME_SEVERITY_DATA = json.load(f)

MATCHING_CRIME_SCORES = [(re.compile(_normalize(entry["crime_type"]).replace(" ", ".*"), re.IGNORECASE), entry["severity"]) for entry in CRIME_SEVERITY_DATA]

# MATCHING_CRIME_SCORES: list[tuple[re.Pattern, int]] = [] # regex matching and assigning a score 

def calc_crime_severity(crime_label: str) -> float:
    """
    Map ONE crime label to a severity level (1-5)
    """
    if not crime_label:
        return 0
    normalized = _normalize(crime_label)
    for pattern, score in MATCHING_CRIME_SCORES:
        if pattern.search(normalized):
            return score
    return 2


def calc_severity_score(crimes: list[str]) -> float:
    """
    Given a list of crime labels that occured in a location, calculate the average severity score 
    """
    if not crimes:
        return 0
    total = sum(calc_crime_severity(c) for c in crimes)
    return total / len(crimes)
    
def calc_safety_score(num_crimes: int, severity_score: float, population: int) -> float:
    """ 
    Given the number of crimes in the area, the severity score of crimes in the area (calculated from
    calc_severity_score function) and the population, calculate the overall safety score for the
    location
    """
    if population <= 0:
        return 0
    risk = (num_crimes * severity_score) / population
    score = max(0, 100 - (risk * 10000))
    return round(min(score, 100), 2)
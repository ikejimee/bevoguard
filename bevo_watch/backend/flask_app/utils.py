import re

CRIME_SEVERITY = { 
                  # 5 - Severe 
                  "homicide": 5, "murder": 5, "manslaughter": 5, "sexual assault": 5, 
                  "rape": 5, "kidnapping": 5, "arson": 5, "aggravated assault": 5, 
                  "armed robbery": 5, 
                  # 4 - High 
                  "assault": 4, "domestic violence": 4, "carjacking": 4, "burglary": 4,
                  "robbery": 4, "shooting": 4, "stabbing": 4, "hate crime": 4, 
                  # 3 - Moderate
                  "theft": 3, "motor vehicle theft": 3, "fraud": 3, "drug trafficking": 3,
                  "weapon violation": 3, "trespassing": 3, "vandalism": 3, 
                  # 2 - Low 
                  "disorderly conduct": 2, "shoplifting": 2, "petty theft": 2, 
                  "public intoxication": 2, "minor drug possession": 2, "noise complaint": 2, 
                  # 1 - Very Low 
                  "loitering": 1, "traffic violation": 1, "curfew violation": 1, "littering": 1, 
                  "parking violation": 1 
                  }


def _normalize():
    """
    Normalise crime labels through lowercase, stripping spacing, consistent punctuation, etc.
    """
    pass

MATCHING_CRIME_SCORES: list[tuple[re.Pattern, int]] = [] # regex matching and assigning a score 

def calc_crime_severity(crime_label: str) -> float:
    """
    Map ONE crime label to a severity level (1-5)
    """
    pass


def calc_severity_score(crimes: list[str]) -> float:
    """
    Given a list of crime labels that occured in a location, calculate the average severity score 
    """
    
    
def calc_safety_score(num_crimes: int, severity_score: float, population: int) -> float:
    """ 
    Given the number of crimes in the area, the severity score of crimes in the area (calculated from
    calc_severity_score function) and the population, calculate the overall safety score for the
    location
    """
    pass
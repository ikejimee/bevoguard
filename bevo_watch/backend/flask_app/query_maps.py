try:
    # When running as a package, e.g. flask_app.query_maps
    from .models import Location, Event, Resource
except ImportError:
    # When running as top-level modules in tests
    from models import Location, Event, Resource


"""
Query maps for filtering and sorting
"""

LOCATIONS_FILTERS = {
    "on_campus": Location.on_campus,
    "risk": Location.risk
}

LOCATIONS_SORTS = {
    "name": Location.name,
    "crime_rate": Location.crime_rate,
    "safety_score": Location.safety_score
}

EVENTS_FILTERS = {
    "type": Event.type,
    "status": Event.status
}

EVENTS_SORTS = {
    "report_date": Event.report_date,
    "report_time": Event.report_time,
    "date": Event.date,
    "time":Event.time,
    "severity": Event.severity
}

RESOURCES_FILTERS = {
    "source": Resource.source,
    "topic": Resource.topic,
}

RESOURCES_SORTS = {
    "title": Resource.title,
    "published": Resource.published,
    "description": Resource.description
}
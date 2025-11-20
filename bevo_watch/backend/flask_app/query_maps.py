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
    "city": Location.city,
    "type": Location.type,
    "risk": Location.risk
}

LOCATIONS_SORTS = {
    "name": Location.name,
    "safety_score": Location.safety_score
}

EVENTS_FILTERS = {
    "type": Event.type,
    "status": Event.status
}

EVENTS_SORTS = {
    "name": [Event.type, Event.date_from],
    "date": Event.date_from,
    "severity": Event.severity
}

RESOURCES_FILTERS = {
    "source": Resource.source,
    "topic": Resource.topic,
    "type": Resource.type
}

RESOURCES_SORTS = {
    "title": Resource.title,
    "published": Resource.published
}
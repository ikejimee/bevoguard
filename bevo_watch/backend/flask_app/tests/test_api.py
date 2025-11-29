import pytest
import sys
import os
from datetime import datetime

parent_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(parent_dir)

from app import api
from models import db, Resource, Event, Location


@pytest.fixture(scope="function")
def client():
    api.config["TESTING"] = True
    api.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"
    api.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    with api.app_context():
        db.drop_all()
        db.create_all()

        # Locations with risk + type so filtering/sorting has data to work with
        # Locations with risk + safety_score so filtering/sorting has data to work with
        loc1 = Location(
            name="UT Austin",
            safety_score=72,
            on_campus=True,
            crime_rate=10,
            risk="theft assault",
            limit=100,
            page=1,
            per_page=10,
        )
        loc2 = Location(
            name="Downtown",
            safety_score=65,
            on_campus=False,
            crime_rate=20,
            risk="flood",
            limit=100,
            page=1,
            per_page=10,
        )
        loc3 = Location(
            name="Zilker",
            safety_score=80,
            on_campus=False,
            crime_rate=5,
            risk="assault",
            limit=100,
            page=1,
            per_page=10,
        )


        # Events with explicit dates
        ev1 = Event(
            type="crime",
            severity="low",
            status="active",
            date=datetime(2025, 1, 1).date(),
            time=datetime(2025, 1, 1, 12, 0, 0).time(),
        )
        ev2 = Event(
            type="weather",
            severity="high",
            status="resolved",
            date=datetime(2025, 1, 2).date(),
            time=datetime(2025, 1, 2, 12, 0, 0).time(),
        )


        # Resources with explicit published dates
        # Resources with explicit published dates
        res1 = Resource(
            title="Campus Safety Guide",
            topic="safety",
            source="UTPD",
            description="Safety tips for campus.",
            published=datetime(2025, 1, 5, 9, 0, 0),
        )
        res2 = Resource(
            title="Flood Hotline",
            topic="weather",
            source="City of Austin",
            description="Flood-related hotline information.",
            published=datetime(2025, 1, 3, 9, 0, 0),
        )


        # Relationships
        ev1.locations.append(loc1)
        ev2.locations.append(loc2)
        res1.locations.append(loc1)
        res2.locations.append(loc2)
        res1.events.append(ev1)
        res2.events.append(ev2)

        db.session.add_all([loc1, loc2, loc3, ev1, ev2, res1, res2])
        db.session.commit()

    # ⬇️ this part stays the same
    with api.test_client() as c:
        yield c


def assert_ok_json(resp):
    assert resp.status_code == 200
    assert resp.is_json


# ----------------------
# /health
# ----------------------
def test_health_ok(client):
    resp = client.get("/health")
    assert_ok_json(resp)
    assert resp.get_json().get("status") == "ok"


# ----------------------
# /locations
# ----------------------
def test_get_locations_default_pagination(client):
    resp = client.get("/locations")
    assert_ok_json(resp)
    payload = resp.get_json()
    items = payload["items"]
    meta = payload["pagination"]

    assert isinstance(items, list)
    assert meta["total_items"] == 3
    assert meta["page"] == 1
    assert meta["per_page"] == 10
    assert meta["total_pages"] == 1
    assert meta["has_prev"] is False
    assert meta["has_next"] is False
    assert len(items) == 3
    assert {"id", "name", "safety_score", "risk"} <= set(items[0].keys())



def test_get_locations_custom_pagination(client):
    resp = client.get("/locations?page=1&per_page=2")
    assert_ok_json(resp)
    payload = resp.get_json()
    assert payload["pagination"]["total_items"] == 3
    assert payload["pagination"]["total_pages"] == 2
    assert payload["pagination"]["page"] == 1
    assert payload["pagination"]["per_page"] == 2
    assert payload["pagination"]["has_prev"] is False
    assert payload["pagination"]["has_next"] is True
    assert len(payload["items"]) == 2

    resp2 = client.get("/locations?page=2&per_page=2")
    assert_ok_json(resp2)
    payload2 = resp2.get_json()
    assert payload2["pagination"]["page"] == 2
    assert payload2["pagination"]["has_prev"] is True
    assert payload2["pagination"]["has_next"] is False
    assert len(payload2["items"]) == 1


def test_get_locations_invalid_pagination_falls_back_to_defaults(client):
    resp = client.get("/locations?page=abc&per_page=-5")
    assert_ok_json(resp)
    payload = resp.get_json()
    assert payload["pagination"]["page"] == 1
    assert payload["pagination"]["per_page"] == 10
    assert len(payload["items"]) == 3


def test_get_location_by_id_found(client):
    list_resp = client.get("/locations")
    loc_id = list_resp.get_json()["items"][0]["id"]

    resp = client.get(f"/locations/{loc_id}")
    assert_ok_json(resp)
    item = resp.get_json()["data"]
    assert item["id"] == loc_id
    assert "name" in item


def test_get_location_by_id_not_found(client):
    resp = client.get("/locations/999999")
    assert resp.status_code == 404
    assert resp.is_json
    assert resp.get_json().get("error") == "Location not found"


# ----------------------
# /events
# ----------------------
def test_get_events_list(client):
    resp = client.get("/events")
    assert_ok_json(resp)
    payload = resp.get_json()
    assert payload["pagination"]["total_items"] == 2
    assert len(payload["items"]) == 2
    assert {"id", "type", "severity"} <= set(payload["items"][0].keys())


def test_get_event_by_id_found(client):
    list_resp = client.get("/events")
    evt_id = list_resp.get_json()["items"][0]["id"]

    resp = client.get(f"/events/{evt_id}")
    assert_ok_json(resp)
    item = resp.get_json()["data"]
    assert item["id"] == evt_id
    assert "type" in item


def test_get_event_by_id_not_found(client):
    resp = client.get("/events/999999")
    assert resp.status_code == 404
    assert resp.is_json
    assert resp.get_json().get("error") == "Event not found"


# ----------------------
# /resources
# ----------------------
def test_get_resources_list(client):
    resp = client.get("/resources")
    assert_ok_json(resp)
    payload = resp.get_json()
    assert payload["pagination"]["total_items"] == 2
    assert len(payload["items"]) == 2
    assert {"title", "topic", "source"} <= set(payload["items"][0].keys())



def test_get_resource_by_id_found(client):
    list_resp = client.get("/resources")
    res_id = list_resp.get_json()["items"][0]["id"]

    resp = client.get(f"/resources/{res_id}")
    assert_ok_json(resp)
    item = resp.get_json()["data"]
    assert item["id"] == res_id
    assert "title" in item


def test_get_resource_by_id_not_found(client):
    resp = client.get("/resources/999999")
    assert resp.status_code == 404
    assert resp.is_json
    assert resp.get_json().get("error") == "Resource not found"


# ======================
# Relationship endpoints
# ======================

def test_get_event_locations(client):
    evt_id = client.get("/events").get_json()["items"][0]["id"]
    resp = client.get(f"/events/{evt_id}/locations")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["event_id"] == evt_id
    assert isinstance(body["locations"], list)


def test_get_event_resources(client):
    evt_id = client.get("/events").get_json()["items"][0]["id"]
    resp = client.get(f"/events/{evt_id}/resources")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["event_id"] == evt_id
    assert isinstance(body["resources"], list)


def test_get_event_relationships_not_found(client):
    assert client.get("/events/999999/locations").status_code == 404
    assert client.get("/events/999999/resources").status_code == 404


def test_get_location_events(client):
    loc_id = client.get("/locations").get_json()["items"][0]["id"]
    resp = client.get(f"/locations/{loc_id}/events")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["location_id"] == loc_id
    assert isinstance(body["events"], list)


def test_get_location_resources(client):
    loc_id = client.get("/locations").get_json()["items"][0]["id"]
    resp = client.get(f"/locations/{loc_id}/resources")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["location_id"] == loc_id
    assert isinstance(body["resources"], list)


def test_get_location_relationships_not_found(client):
    assert client.get("/locations/999999/events").status_code == 404
    assert client.get("/locations/999999/resources").status_code == 404


def test_get_resource_events(client):
    res_id = client.get("/resources").get_json()["items"][0]["id"]
    resp = client.get(f"/resources/{res_id}/events")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["resource_id"] == res_id
    assert isinstance(body["events"], list)


def test_get_resource_locations(client):
    res_id = client.get("/resources").get_json()["items"][0]["id"]
    resp = client.get(f"/resources/{res_id}/locations")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["resource_id"] == res_id
    assert isinstance(body["locations"], list)


def test_get_resource_relationships_not_found(client):
    assert client.get("/resources/999999/events").status_code == 404
    assert client.get("/resources/999999/locations").status_code == 404



# ======================
# Filtering/Sorting
# ======================

# Locations filtering/sorting tests

def test_filter_locations_by_risk_multi_value(client):
    """
    risk filter should support comma-separated values and OR them together.
    We expect locations whose risk contains 'theft' or 'assault'.
    """
    resp = client.get("/locations?risk=theft,assault")
    assert_ok_json(resp)
    payload = resp.get_json()
    items = payload["items"]
    names = {item["name"] for item in items}

    # loc1: "theft assault", loc3: "assault" -> both should match
    assert "UT Austin" in names
    assert "Zilker" in names
    # loc2: "flood" -> should NOT match
    assert "Downtown" not in names


def test_sort_locations_by_safety_score_desc(client):
    """
    Ensure sort=-safety_score orders locations from highest to lowest safety_score.
    """
    resp = client.get("/locations?sort=-safety_score")
    assert_ok_json(resp)
    payload = resp.get_json()
    items = payload["items"]
    names_in_order = [item["name"] for item in items]

    # safety_scores: Zilker=80, UT Austin=72, Downtown=65
    assert names_in_order == ["Zilker", "UT Austin", "Downtown"]


# Events filtering/sorting tests
def test_filter_events_by_status(client):
    """
    Filter events by status=active should only return active events.
    """
    resp = client.get("/events?status=active")
    assert_ok_json(resp)
    payload = resp.get_json()
    items = payload["items"]

    assert len(items) == 1
    assert items[0]["status"] == "active"
    assert items[0]["type"] == "crime"  # ev1


def test_sort_events_by_date_asc(client):
    """
    sort=date should order by Event.date ascending.
    ev1: 2025-01-01, ev2: 2025-01-02
    """
    resp = client.get("/events?sort=date")
    assert_ok_json(resp)
    payload = resp.get_json()
    items = payload["items"]
    types_in_order = [item["type"] for item in items]

    assert types_in_order == ["crime", "weather"]
    
# Resources filtering/sorting tests
def test_filter_resources_by_source(client):
    """
    Filter resources by source=UTPD should only return res1.
    """
    resp = client.get("/resources?source=UTPD")
    assert_ok_json(resp)
    payload = resp.get_json()
    items = payload["items"]

    assert len(items) == 1
    assert items[0]["title"] == "Campus Safety Guide"
    assert items[0]["source"] == "UTPD"


def test_sort_resources_by_title_asc(client):
    """
    sort=title should order resources alphabetically by title.
    """
    resp = client.get("/resources?sort=title")
    assert_ok_json(resp)
    payload = resp.get_json()
    items = payload["items"]
    titles_in_order = [item["title"] for item in items]

    # "Campus Safety Guide" < "Flood Hotline"
    assert titles_in_order == ["Campus Safety Guide", "Flood Hotline"]


# ======================
# Searching
# ======================

# -------- LOCATIONS SEARCH --------

def test_search_locations_phrase(client):
    """
    Phrase search: q='"UT Austin"' should return the exact location first.
    """
    resp = client.get('/locations?q="UT Austin"')
    assert_ok_json(resp)
    items = resp.get_json()['items']

    assert len(items) == 1
    assert items[0]['name'] == "UT Austin"


def test_search_locations_AND_terms(client):
    """
    AND search: q='theft assault' should return locations whose risk contains both words.
    """
    resp = client.get('/locations?q=theft assault')
    assert_ok_json(resp)
    items = resp.get_json()['items']
    names = {i['name'] for i in items}

    # loc1: "theft assault", loc3: "assault" -> only loc1 has both terms
    assert "UT Austin" in names
    assert "Zilker" not in names
    assert len(items) == 1


def test_search_locations_OR_fallback(client):
    """
    OR search fallback: q='flood theft' should match locations with either risk term.
    """
    resp = client.get('/locations?q=flood theft')
    assert_ok_json(resp)
    items = resp.get_json()['items']
    names = {i['name'] for i in items}

    # loc1: "theft assault", loc2: "flood" -> both should match
    assert "UT Austin" in names
    assert "Downtown" in names
    assert "Zilker" not in names
    assert len(items) == 2


def test_search_locations_ranking(client):
    """
    Ensure results are ranked by weights (name > risk) when multiple matches exist.
    """
    resp = client.get('/locations?q=Austin theft')
    assert_ok_json(resp)
    items = resp.get_json()['items']

    # "UT Austin" should come first because 'Austin' matches name (higher weight)
    assert items[0]['name'] == "UT Austin"
    # Next could be any matching location by risk field
    assert len(items) == 1

# -------- EVENTS SEARCH --------

def test_search_events_phrase(client):
    """
    Phrase search: q='"crime"' should return the exact event type first.
    """
    resp = client.get('/events?q="crime"')
    assert_ok_json(resp)
    items = resp.get_json()['items']

    assert len(items) >= 1
    assert items[0]['type'] == "crime"


def test_search_events_AND_terms(client):
    """
    AND search: q='crime active' should return events whose type/status contain both words.
    """
    resp = client.get('/events?q=crime active')
    assert_ok_json(resp)
    items = resp.get_json()['items']
    types = {i['type'] for i in items}

    # Only ev1 has type="crime" and status="active"
    assert "crime" in types
    assert "weather" not in types
    assert len(items) == 1


def test_search_events_OR_fallback(client):
    """
    OR search fallback: q='weather resolved' should match events with either term.
    """
    resp = client.get('/events?q=weather resolved')
    assert_ok_json(resp)
    items = resp.get_json()['items']
    types = {i['type'] for i in items}

    # ev2: type="weather", status="resolved" -> should match
    assert "weather" in types
    # ev1: type="crime", status="active" -> does not match
    assert "crime" not in types
    assert len(items) == 1


def test_search_events_ranking(client):
    """
    Ensure results are ranked by weights (type > status) when multiple matches exist.
    """
    resp = client.get('/events?q=crime active')
    assert_ok_json(resp)
    items = resp.get_json()['items']

    # "crime" should come first because type has higher weight
    assert items[0]['type'] == "crime"
    assert len(items) == 1

# -------- RESOURCES SEARCH --------

def test_search_resources_phrase(client):
    """
    Phrase search: q='"Campus Safety Guide"' should return the exact resource first.
    """
    resp = client.get('/resources?q="Campus Safety Guide"')
    assert_ok_json(resp)
    items = resp.get_json()['items']

    assert len(items) >= 1
    assert items[0]['title'] == "Campus Safety Guide"


def test_search_resources_AND_terms(client):
    """
    AND search: q='safety UTPD' should return resources whose fields contain both words.
    """
    resp = client.get('/resources?q=safety UTPD')
    assert_ok_json(resp)
    items = resp.get_json()['items']
    titles = {i['title'] for i in items}

    # Only res1 matches both terms (title/topic/source)
    assert "Campus Safety Guide" in titles
    assert "Flood Hotline" not in titles
    assert len(items) == 1


def test_search_resources_OR_fallback(client):
    """
    OR search fallback: q='weather flood' should match resources with either term.
    """
    resp = client.get('/resources?q=weather flood')
    assert_ok_json(resp)
    items = resp.get_json()['items']
    titles = {i['title'] for i in items}

    # res2: topic="weather", title contains "Flood" -> should match
    assert "Flood Hotline" in titles
    # res1 does not match these terms
    assert "Campus Safety Guide" not in titles
    assert len(items) == 1


def test_search_resources_ranking(client):
    """
    Ensure results are ranked by weights (title > topic > source) when multiple matches exist.
    """
    resp = client.get('/resources?q=Campus safety')
    assert_ok_json(resp)
    items = resp.get_json()['items']

    # "Campus Safety Guide" should come first because title matches
    assert items[0]['title'] == "Campus Safety Guide"
    assert len(items) == 1


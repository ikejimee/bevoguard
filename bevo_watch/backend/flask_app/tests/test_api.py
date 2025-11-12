# backend/flask_app/tests/test_api.py
import pytest
import sys
import os

parent_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(parent_dir)

from app import api
from models import db, Resource, Event, Location

@pytest.fixture(scope="function")
def client():
    """
    Use in-memory SQLite for each test and seed minimal data
    that matches the current models.
    """
    api.config["TESTING"] = True
    api.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"
    api.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    with api.app_context():
        db.drop_all()
        db.create_all()

        # ---- Seed data (aligned to your schema) ----
        # Location has: id, name, city, limit, safety_score (Integer), type (enum: neighbourhood/street/district), risk, latitude, longitude
        loc1 = Location(name="UT Austin", city="Austin", safety_score=72, latitude=30.2849, longitude=-97.7341)
        loc2 = Location(name="Downtown", city="Austin", safety_score=65, latitude=30.2672, longitude=-97.7431)
        loc3 = Location(name="Zilker",   city="Austin", safety_score=80, latitude=30.2669, longitude=-97.7726)

        # Event uses enums: type in {'crime','traffic','weather'}, severity in {'very low','low','medium','high','severe'}
        ev1 = Event(type="crime",   severity="low",  status="active")
        ev2 = Event(type="weather", severity="high", status="resolved")

        # Resource.type enum includes 'guide' and 'hotline'
        res1 = Resource(title="Campus Safety Guide", topic="safety",  source="UTPD",            type="guide")
        res2 = Resource(title="Flood Hotline",       topic="weather", source="City of Austin",  type="hotline")

        # Relationships
        ev1.locations.append(loc1)
        ev2.locations.append(loc2)
        res1.locations.append(loc1)
        res2.locations.append(loc2)
        res1.events.append(ev1)
        res2.events.append(ev2)

        db.session.add_all([loc1, loc2, loc3, ev1, ev2, res1, res2])
        db.session.commit()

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
    data = payload["data"]
    meta = payload["pagination"]

    assert isinstance(data, list)
    assert meta["total_items"] == 3
    assert meta["page"] == 1
    assert meta["per_page"] == 10
    assert meta["total_pages"] == 1
    assert meta["has_prev"] is False
    assert meta["has_next"] is False
    assert len(data) == 3

    # Expect at least these keys from your Location.to_dict()
    assert {"id", "name", "city", "safety_score"} <= set(data[0].keys())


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
    assert len(payload["data"]) == 2

    resp2 = client.get("/locations?page=2&per_page=2")
    assert_ok_json(resp2)
    payload2 = resp2.get_json()
    assert payload2["pagination"]["page"] == 2
    assert payload2["pagination"]["has_prev"] is True
    assert payload2["pagination"]["has_next"] is False
    assert len(payload2["data"]) == 1


def test_get_locations_invalid_pagination_falls_back_to_defaults(client):
    resp = client.get("/locations?page=abc&per_page=-5")
    assert_ok_json(resp)
    payload = resp.get_json()
    assert payload["pagination"]["page"] == 1
    assert payload["pagination"]["per_page"] == 10
    assert len(payload["data"]) == 3


def test_get_location_by_id_found(client):
    list_resp = client.get("/locations")
    loc_id = list_resp.get_json()["data"][0]["id"]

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
    assert len(payload["data"]) == 2

    # Your Event.to_dict() returns "type", not "event_type"
    assert {"id", "type", "severity"} <= set(payload["data"][0].keys())


def test_get_event_by_id_found(client):
    list_resp = client.get("/events")
    evt_id = list_resp.get_json()["data"][0]["id"]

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
    assert len(payload["data"]) == 2
    assert {"title", "topic", "type"} <= set(payload["data"][0].keys())


def test_get_resource_by_id_found(client):
    list_resp = client.get("/resources")
    res_id = list_resp.get_json()["data"][0]["id"]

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

# ---- Event -> Locations / Resources ----
def test_get_event_locations(client):
    evt_id = client.get("/events").get_json()["data"][0]["id"]
    resp = client.get(f"/events/{evt_id}/locations")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["event_id"] == evt_id
    assert isinstance(body["locations"], list)


def test_get_event_resources(client):
    evt_id = client.get("/events").get_json()["data"][0]["id"]
    resp = client.get(f"/events/{evt_id}/resources")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["event_id"] == evt_id
    assert isinstance(body["resources"], list)


def test_get_event_relationships_not_found(client):
    resp1 = client.get("/events/999999/locations")
    resp2 = client.get("/events/999999/resources")
    assert resp1.status_code == 404
    assert resp2.status_code == 404


# ---- Location -> Events / Resources ----
def test_get_location_events(client):
    loc_id = client.get("/locations").get_json()["data"][0]["id"]
    resp = client.get(f"/locations/{loc_id}/events")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["location_id"] == loc_id
    assert isinstance(body["events"], list)


def test_get_location_resources(client):
    loc_id = client.get("/locations").get_json()["data"][0]["id"]
    resp = client.get(f"/locations/{loc_id}/resources")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["location_id"] == loc_id
    assert isinstance(body["resources"], list)


def test_get_location_relationships_not_found(client):
    resp1 = client.get("/locations/999999/events")
    resp2 = client.get("/locations/999999/resources")
    assert resp1.status_code == 404
    assert resp2.status_code == 404


# ---- Resource -> Events / Locations ----
def test_get_resource_events(client):
    res_id = client.get("/resources").get_json()["data"][0]["id"]
    resp = client.get(f"/resources/{res_id}/events")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["resource_id"] == res_id
    assert isinstance(body["events"], list)


def test_get_resource_locations(client):
    res_id = client.get("/resources").get_json()["data"][0]["id"]
    resp = client.get(f"/resources/{res_id}/locations")
    assert_ok_json(resp)
    body = resp.get_json()
    assert body["resource_id"] == res_id
    assert isinstance(body["locations"], list)


def test_get_resource_relationships_not_found(client):
    resp1 = client.get("/resources/999999/events")
    resp2 = client.get("/resources/999999/locations")
    assert resp1.status_code == 404
    assert resp2.status_code == 404
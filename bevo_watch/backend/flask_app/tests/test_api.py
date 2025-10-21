# tests/test_api.py
import os
import pytest

# Important: import your app module where `api`, `db`, and models are defined.
# If your file is named differently, change "app" below accordingly.
import app as app_module
from app import db, Resource, Event, Location


@pytest.fixture(scope="function")
def client():
    """
    Configure the Flask test client with an in-memory SQLite database.
    Recreate tables and seed test data per test for isolation.
    """
    api = app_module.api  # the Flask instance defined in app.py

    # Use in-memory SQLite for tests
    api.config["TESTING"] = True
    api.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"
    api.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    with api.app_context():
        db.drop_all()
        db.create_all()

        # ---- Seed data ----
        loc1 = Location(name="UT Austin", neighborhood="West Campus", city="Austin",
                        safety_score=72.5, latitude=30.2849, longitude=-97.7341)
        loc2 = Location(name="Downtown", neighborhood="2nd Street", city="Austin",
                        safety_score=65.0, latitude=30.2672, longitude=-97.7431)
        loc3 = Location(name="Zilker", neighborhood="Zilker", city="Austin",
                        safety_score=80.1, latitude=30.2669, longitude=-97.7726)

        ev1 = Event(event_type="crime", description="Bike theft", severity="low")
        ev2 = Event(event_type="weather", description="Severe thunderstorm", severity="high")

        res1 = Resource(title="Campus Safety Guide", topic="safety", source="UTPD", type="guide")
        res2 = Resource(title="Flood Hotline", topic="weather", source="City of Austin", type="hotline")

        # Optional: create a few simple relationships
        ev1.locations.append(loc1)
        ev2.locations.append(loc2)
        res1.locations.append(loc1)
        res2.locations.append(loc2)
        res1.events.append(ev1)
        res2.events.append(ev2)

        db.session.add_all([loc1, loc2, loc3, ev1, ev2, res1, res2])
        db.session.commit()

    with api.test_client() as client:
        yield client


def assert_ok_json(resp):
    assert resp.status_code == 200
    assert resp.is_json


# ----------------------
# /api/health
# ----------------------
def test_health_ok(client):
    resp = client.get("/api/health")
    assert_ok_json(resp)
    assert resp.get_json().get("status") == "ok"


# ----------------------
# /api/locations
# ----------------------
def test_get_locations_default_pagination(client):
    resp = client.get("/api/locations")
    assert_ok_json(resp)
    payload = resp.get_json()
    data = payload["data"]
    meta = payload["pagination"]

    assert isinstance(data, list)
    # We seeded 3 locations
    assert meta["total_items"] == 3
    assert meta["page"] == 1
    assert meta["per_page"] == 10
    assert meta["total_pages"] == 1
    assert meta["has_prev"] is False
    assert meta["has_next"] is False
    # all items should be returned since per_page default is 10
    assert len(data) == 3
    assert {"name", "city", "safety_score"} <= set(data[0].keys())


def test_get_locations_custom_pagination(client):
    # Ask for per_page=2 -> should split the 3 items across 2 pages
    resp = client.get("/api/locations?page=1&per_page=2")
    assert_ok_json(resp)
    payload = resp.get_json()
    assert payload["pagination"]["total_items"] == 3
    assert payload["pagination"]["total_pages"] == 2
    assert payload["pagination"]["page"] == 1
    assert payload["pagination"]["per_page"] == 2
    assert payload["pagination"]["has_prev"] is False
    assert payload["pagination"]["has_next"] is True
    assert len(payload["data"]) == 2

    # Page 2 should contain the last item
    resp2 = client.get("/api/locations?page=2&per_page=2")
    assert_ok_json(resp2)
    payload2 = resp2.get_json()
    assert payload2["pagination"]["page"] == 2
    assert payload2["pagination"]["has_prev"] is True
    assert payload2["pagination"]["has_next"] is False
    assert len(payload2["data"]) == 1


def test_get_locations_invalid_pagination_falls_back_to_defaults(client):
    # Non-integer and negative values should fall back to defaults (page=1, per_page=10)
    resp = client.get("/api/locations?page=abc&per_page=-5")
    assert_ok_json(resp)
    payload = resp.get_json()
    assert payload["pagination"]["page"] == 1
    assert payload["pagination"]["per_page"] == 10
    assert len(payload["data"]) == 3  # we seeded 3 locations


def test_get_location_by_id_found(client):
    # Fetch a list, grab an id, then fetch by that id
    list_resp = client.get("/api/locations")
    loc_id = list_resp.get_json()["data"][0]["id"]

    resp = client.get(f"/api/locations/{loc_id}")
    assert_ok_json(resp)
    item = resp.get_json()["data"]
    assert item["id"] == loc_id
    assert "name" in item


def test_get_location_by_id_not_found(client):
    resp = client.get("/api/locations/999999")
    assert resp.status_code == 404
    assert resp.is_json
    assert resp.get_json().get("error") == "Location not found"


# ----------------------
# /api/events
# ----------------------
def test_get_events_list(client):
    resp = client.get("/api/events")
    assert_ok_json(resp)
    payload = resp.get_json()
    assert payload["pagination"]["total_items"] == 2
    assert len(payload["data"]) == 2
    assert {"event_type", "severity"} <= set(payload["data"][0].keys())


def test_get_event_by_id_found(client):
    list_resp = client.get("/api/events")
    evt_id = list_resp.get_json()["data"][0]["id"]

    resp = client.get(f"/api/events/{evt_id}")
    assert_ok_json(resp)
    item = resp.get_json()["data"]
    assert item["id"] == evt_id
    assert "event_type" in item


def test_get_event_by_id_not_found(client):
    resp = client.get("/api/events/999999")
    assert resp.status_code == 404
    assert resp.is_json
    assert resp.get_json().get("error") == "Event not found"


# ----------------------
# /api/resources
# ----------------------
def test_get_resources_list(client):
    resp = client.get("/api/resources")
    assert_ok_json(resp)
    payload = resp.get_json()
    assert payload["pagination"]["total_items"] == 2
    assert len(payload["data"]) == 2
    assert {"title", "topic", "type"} <= set(payload["data"][0].keys())


def test_get_resource_by_id_found(client):
    list_resp = client.get("/api/resources")
    res_id = list_resp.get_json()["data"][0]["id"]

    resp = client.get(f"/api/resources/{res_id}")
    assert_ok_json(resp)
    item = resp.get_json()["data"]
    assert item["id"] == res_id
    assert "title" in item


def test_get_resource_by_id_not_found(client):
    resp = client.get("/api/resources/999999")
    assert resp.status_code == 404
    assert resp.is_json
    assert resp.get_json().get("error") == "Resource not found"

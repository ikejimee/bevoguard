"""
Standalone tester for server.py scraping logic.
No Flask app required — this directly calls the scraping functions.
"""

import pytest
from flask_app.server import fetch_gitlab_stats, fetch_austin_events


def test_gitlab_scraping():
    """Tests the GitLab scraping logic from server.py."""
    stats = fetch_gitlab_stats()
    assert isinstance(stats, dict)
    assert "Daniel Nguyen" in stats
    assert all(isinstance(v["commits"], int) for v in stats.values())
    assert all(isinstance(v["issues"], int) for v in stats.values())

    print("\n✅ GitLab scraping passed successfully.")
    print("Sample:", {k: stats[k] for k in list(stats.keys())[:2]})


def test_austin_scraping():
    """Tests the Austin city scraping logic from server.py."""
    data = fetch_austin_events(limit=5)
    assert isinstance(data, list)
    assert len(data) > 0

    first = data[0]
    assert "crime_type" in first
    assert "severity" in first
    assert "safety_score" in first
    assert isinstance(first["severity"], (int, float))
    assert isinstance(first["safety_score"], (int, float))

    print("\n✅ Austin scraping passed successfully.")
    print("Sample record:", first)


if __name__ == "__main__":
    print("🚀 Running standalone scraping test...\n")
    test_gitlab_scraping()
    test_austin_scraping()

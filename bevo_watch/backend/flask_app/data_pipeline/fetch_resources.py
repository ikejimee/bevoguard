# fetch_resources_us.py
import requests
import json
import hashlib

API_KEY = "pub_115238699a3448aeb0fb3e6d850fa8e9"
OUTPUT = "../data/resources1.json"

KEYWORDS = [
    "crime", "burglary", "theft", "robbery",
    "assault", "police", "public safety",
    "campus safety", "fraud", "harassment",
    "vandalism", "arson", "intoxication"
]


def fetch_us_news(keyword):
    url = (
        "https://newsdata.io/api/1/news"
        f"?apikey={API_KEY}&country=us&category=crime&q={keyword}"
    )

    r = requests.get(url).json()

    # print small summary instead of full blob
    print(f"{keyword}: {len(r.get('results', []))} results")

    if r.get("status") == "error":
        print("API error:", r.get("results"))
        return []

    results = r.get("results")
    if not results or not isinstance(results, list):
        return []

    articles = []

    for a in results:
        if not isinstance(a, dict):
            continue

        title = a.get("title")
        link = a.get("link")

        if not title or not link:
            continue

        article_id = hashlib.md5(link.encode()).hexdigest()[:12]

        source_name = a.get("source_name") or a.get("source_id") or "Unknown"

        articles.append({
            "id": f"us_{article_id}",
            "title": title,
            "description": a.get("description"),
            "link": link,
            "published": a.get("pubDate"),
            "image": a.get("image_url"),
            "keyword": keyword,
            "source": source_name    # ⭐ ONLY ADD THIS
        })

    return articles


def fetch_all_us_news():
    all_news = []
    seen = set()

    for kw in KEYWORDS:
        print("\n🔎 Fetching keyword:", kw)
        arts = fetch_us_news(kw)

        for a in arts:
            if a["id"] not in seen:
                seen.add(a["id"])
                all_news.append(a)

    with open(OUTPUT, "w") as f:
        json.dump(all_news, f, indent=4)

    print(f"\n✅ Saved {len(all_news)} US-only news items → {OUTPUT}")


if __name__ == "__main__":
    fetch_all_us_news()

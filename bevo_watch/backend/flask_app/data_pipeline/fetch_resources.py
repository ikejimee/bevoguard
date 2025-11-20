# fetch_resources.py
import requests
import json
import hashlib

API_KEY = "ee36e17ed5f49735d701424aa2b09fea"
OUTPUT = "../data/resources.json"

CATEGORIES = [
    "theft", "burglary", "robbery", "assault", "harassment",
    "vandalism", "arson", "drugs", "intoxication", "fraud",
    "cybercrime", "identity theft", "stalking", "domestic violence",
    "public safety", "campus safety", "self defense", "police", "crime"
]

# max allowed by GNews free tier is usually 100
MAX_ARTICLES = 100


def fetch_articles_for_category(category):
    url = (
        f"https://gnews.io/api/v4/search"
        f"?q={category}&lang=en&max={MAX_ARTICLES}&apikey={API_KEY}"
    )

    try:
        r = requests.get(url)
        data = r.json()

        if "articles" not in data:
            print(f"⚠️ No articles for '{category}'")
            return []

        articles = []
        for a in data["articles"]:
            title = a.get("title")
            description = a.get("description")
            url = a.get("url")

            if not title or not url:
                continue

            article_id = hashlib.md5(url.encode()).hexdigest()[:12]  # unique stable id

            articles.append({
                "id": f"res_{article_id}",
                "title": title,
                "description": description,
                "link": url,
                "published": a.get("publishedAt"),
                "image": a.get("image"),
                "category": category
            })

        return articles

    except Exception as e:
        print(f"❌ Error fetching {category}: {e}")
        return []


def fetch_all_resources():
    all_resources = []
    unique_ids = set()

    print("🚀 Fetching crime-related resources via GNews...\n")

    for category in CATEGORIES:
        print(f"📌 Fetching category: {category}")

        articles = fetch_articles_for_category(category)

        for a in articles:
            if a["id"] not in unique_ids:
                unique_ids.add(a["id"])
                all_resources.append(a)

    print("\n🧹 Removing duplicates & cleaning...")
    print(f"Found {len(all_resources)} total resources.")

    with open(OUTPUT, "w") as f:
        json.dump(all_resources, f, indent=4)

    print(f"\n✅ Saved {len(all_resources)} resources → {OUTPUT}")
    print("Done!")


if __name__ == "__main__":
    fetch_all_resources()

import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import fetch from "node-fetch";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5050;
app.use(cors());

const PROJECT_ID = process.env.PROJECT_ID || "74742654";

const members = {
  "Daniel Nguyen": { username: "danieln.guyen", gitlabAuthor: "Daniel Nguyen", commits: 0, issues: 0, tests: 0 },
  "Bethany Aung": { username: "bethany.aung", gitlabAuthor: "Bethany", commits: 0, issues: 0, tests: 0 },
  "Seher Taneja": { username: "seher.taneja", gitlabAuthor: "Seher Taneja", commits: 0, issues: 0, tests: 0 },
  "Gautham Saravanan": { username: "gautham.saravanan", gitlabAuthor: "Gautham", commits: 0, issues: 0, tests: 0 },
};

app.get("/gitlab/statistics", async (request, response) => {
  try {
    const headers = { Accept: "application/json", "PRIVATE-TOKEN": process.env.GITLAB_TOKEN,};

    // Fetch commits
    const commitResponse = await fetch(`https://gitlab.com/api/v4/projects/${PROJECT_ID}/repository/commits?per_page=100`, { headers });
    const commitsData = await commitResponse.json();

    // Reset counts
    for (const name in members) {
      members[name].commits = 0;
    }

    // Count commits by author_name
    for (const commit of commitsData) {
      const authorName = commit.author_name?.toLowerCase() || "";
      for (const name in members) {
        if (authorName === members[name].gitlabAuthor.toLowerCase()) {
          members[name].commits++;
        }
      }
    }

    // Fetch issues
    const issueResponse = await fetch(`https://gitlab.com/api/v4/projects/${PROJECT_ID}/issues?per_page=100`, { headers });
    const issuesData = await issueResponse.json();

    // Reset counts
    for (const name in members) {
      members[name].issues = 0;
    }

    // Count issues by username
    for (const issue of issuesData) {
      const issueAuthor = issue.author?.username?.toLowerCase() || "";
      for (const name in members) {
        if (issueAuthor === members[name].username.toLowerCase()) {
          members[name].issues++;
        }
      }
    }

    response.json(members);

  } catch (error) {
    response.status(500).json({ error: error.message || "Failed to fetch GitLab stats" });
  }
});

app.get("/austin/incidents", async (req, res) => {
  try {
    const limit = req.query.limit || 1000;
    const offense = req.query.offense || "";
    const whereClause = offense ? `&$where=crime_type like '%25${offense}%25'` : "";

    const url = `https://data.austintexas.gov/resource/fdj4-gpfu.json?$limit=${limit}${whereClause}&$order=occ_date_time DESC`;
    console.log("Fetching:", url);

    const response = await fetch(url);
    if (!response.ok) throw new Error(`Austin API error ${response.status}`);

    const data = await response.json();
    console.log("Sample record:", data[0]);

    const cleanedData = data.map((d) => ({
      id: d.incident_report_number,
      type: d.crime_type || "Unknown",
      category: d.category_description || "Uncategorized",
      date: d.occ_date_time || d.rep_date_time || "N/A",
      district: d.council_district || "N/A",
      status: d.clearance_status || "Unknown",
      locationType: d.location_type || "N/A",
    }));

    res.json(cleanedData);
  } catch (error) {
    console.error("Error fetching Austin data:", error.message);
    res.status(500).json({ error: "Failed to fetch Austin safety incidents" });
  }
});

let cachedAustinData = [];

app.get("/austin/scrape", async (req, res) => {
  try {
    const url = "https://data.austintexas.gov/resource/fdj4-gpfu.json?$limit=1000";
    const response = await fetch(url);
    const data = await response.json();

    cachedAustinData = data;
    res.json({ message: "Data scraped and stored in memory", count: data.length });
  } catch (error) {
    console.error("Scrape failed:", error);
    res.status(500).json({ error: "Failed to scrape data" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
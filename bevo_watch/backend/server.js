import express from "express";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5050;
app.use(cors());

const PROJECT_ID = "74742654";

const members = {
  "Daniel Nguyen": { username: "Daniel Nguyen", commits: 0, issues: 0, tests: 0 },
  "Bethany Aung": { username: "Bethany Aung", commits: 0, issues: 0, tests: 0 },
  "Seher Taneja": { username: "Seher Taneja", commits: 0, issues: 0, tests: 0 },
  "Gautham Saravanan": { username: "Gautham", commits: 0, issues: 0, tests: 0 },
};

app.get("/gitlab/statistics", async (request, response) => {
  try {
    // Fetch commits
    const commitResponse = await fetch(`https://gitlab.com/api/v4/projects/${PROJECT_ID}/repository/commits?per_page=100`);
    const commitsData = await commitResponse.json();

    // Reset counts
    for (const name in members) {
      members[name].commits = 0;
    }

    // Count commits by author_name
    for (const commit of commitsData) {
      for (const name in members) {
        if (commit.author_name.includes(members[name].username)) {
          members[name].commits++;
        }
      }
    }

    // Fetch issues
    const issueResponse = await fetch(`https://gitlab.com/api/v4/projects/${PROJECT_ID}/issues?per_page=100`);
    const issuesData = await issueResponse.json();

    // Reset counts
    for (const name in members) {
        members[name].issues = 0;
      }
  
    // Count issues by author_name
    for (const issue of issuesData) {
    for (const name in members) {
        if (issue.author_name.includes(members[name].username)) {
        members[name].issues++;
        }
    }
    }

    response.json(members);
  } catch (error) {
    response.status(500).json({ error: "Failed to fetch GitLab stats" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});

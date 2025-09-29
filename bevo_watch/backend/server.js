import express from "express";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5050;

const PROJECT_ID = "74742654";

app.get("/gitlab/statistics", async (request, response) => {
  try {
    // Fetch commits
    const commitResponse = await fetch(
      `https://gitlab.com/api/v4/projects/${PROJECT_ID}/repository/commits?per_page=100`
    );
    const commitData = await commitResponse.json();
    const commits = commitData.length;

    // Fetch issues
    const issueResponse = await fetch(
      `https://gitlab.com/api/v4/projects/${PROJECT_ID}/issues?per_page=100`
    );
    const issueData = await issueResponse.json();
    const issues = issueData.length;

    response.json({ commits, issues, tests: 0 });
    
  } catch (error) {
    console.error("Error fetching from GitLab:", error);
    response.status(500).json({ error: "Failed to fetch GitLab stats" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});

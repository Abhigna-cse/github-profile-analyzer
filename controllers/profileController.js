const axios = require("axios");
const { pool } = require("../db");

const GITHUB_API = "https://api.github.com";
const headers = {
  Accept: "application/vnd.github.v3+json",
  ...(process.env.GITHUB_TOKEN && {
    Authorization: `token ${process.env.GITHUB_TOKEN}`,
  }),
};

// Calculate profile score out of 100
const calculateScore = (data) => {
  let score = 0;
  if (data.followers >= 100) score += 25;
  else if (data.followers >= 50) score += 20;
  else if (data.followers >= 10) score += 10;
  else score += 5;

  if (data.public_repos >= 20) score += 25;
  else if (data.public_repos >= 10) score += 15;
  else score += 5;

  if (data.total_stars >= 100) score += 25;
  else if (data.total_stars >= 20) score += 15;
  else score += 5;

  if (data.bio) score += 10;
  if (data.location) score += 5;
  if (data.email) score += 5;
  if (data.company) score += 5;

  return Math.min(score, 100);
};

// POST /api/analyze/:username
const analyzeProfile = async (req, res) => {
  const { username } = req.params;

  try {
    // Fetch user profile
    const userRes = await axios.get(`${GITHUB_API}/users/${username}`, { headers });
    const user = userRes.data;

    // Fetch user repos
    const reposRes = await axios.get(
      `${GITHUB_API}/users/${username}/repos?per_page=100&sort=stars`,
      { headers }
    );
    const repos = reposRes.data;

    // Calculate total stars
    const total_stars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);

    // Get top 3 repos by stars
    const top_repos = repos
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 3)
      .map((r) => ({
        name: r.name,
        stars: r.stargazers_count,
        language: r.language,
        url: r.html_url,
        description: r.description,
      }));

    // Get most used language
    const langCount = {};
    repos.forEach((r) => {
      if (r.language) {
        langCount[r.language] = (langCount[r.language] || 0) + 1;
      }
    });
    const most_used_language =
      Object.keys(langCount).sort((a, b) => langCount[b] - langCount[a])[0] || null;

    const profileData = {
      username: user.login,
      name: user.name || null,
      bio: user.bio || null,
      location: user.location || null,
      company: user.company || null,
      email: user.email || null,
      avatar_url: user.avatar_url,
      public_repos: user.public_repos,
      followers: user.followers,
      following: user.following,
      total_stars,
      most_used_language,
      top_repos: JSON.stringify(top_repos),
      joined_at: user.created_at,
    };

    profileData.profile_score = calculateScore(profileData);

    // Upsert into MySQL
    await pool.execute(
      `INSERT INTO profiles 
        (username, name, bio, location, company, email, avatar_url, public_repos, followers, following, total_stars, most_used_language, top_repos, profile_score, joined_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        name=VALUES(name), bio=VALUES(bio), location=VALUES(location),
        company=VALUES(company), email=VALUES(email), avatar_url=VALUES(avatar_url),
        public_repos=VALUES(public_repos), followers=VALUES(followers),
        following=VALUES(following), total_stars=VALUES(total_stars),
        most_used_language=VALUES(most_used_language), top_repos=VALUES(top_repos),
        profile_score=VALUES(profile_score), joined_at=VALUES(joined_at)`,
      [
        profileData.username, profileData.name, profileData.bio,
        profileData.location, profileData.company, profileData.email,
        profileData.avatar_url, profileData.public_repos, profileData.followers,
        profileData.following, profileData.total_stars, profileData.most_used_language,
        profileData.top_repos, profileData.profile_score, profileData.joined_at,
      ]
    );

    res.status(200).json({
      message: `Profile for '${username}' analyzed and stored successfully`,
      data: { ...profileData, top_repos },
    });
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ error: `GitHub user '${username}' not found` });
    }
    console.error(err.message);
    res.status(500).json({ error: "Something went wrong", details: err.message });
  }
};

// GET /api/profiles
const getAllProfiles = async (req, res) => {
  try {
    const { language, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = "SELECT * FROM profiles";
    const params = [];

    if (language) {
      query += " WHERE most_used_language = ?";
      params.push(language);
    }

    query += " ORDER BY analyzed_at DESC LIMIT ? OFFSET ?";
    params.push(Number(limit), Number(offset));

    const [rows] = await pool.execute(query, params);

    const parsed = rows.map((r) => ({
      ...r,
      top_repos: typeof r.top_repos === "string" ? JSON.parse(r.top_repos) : r.top_repos,
    }));

    res.status(200).json({
      message: "All analyzed profiles",
      count: parsed.length,
      page: Number(page),
      data: parsed,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch profiles", details: err.message });
  }
};

// GET /api/profiles/:username
const getOneProfile = async (req, res) => {
  const { username } = req.params;
  try {
    const [rows] = await pool.execute("SELECT * FROM profiles WHERE username = ?", [username]);

    if (rows.length === 0) {
      return res.status(404).json({
        error: `Profile for '${username}' not found. Analyze it first via POST /api/analyze/${username}`,
      });
    }

    const profile = rows[0];
    profile.top_repos =
      typeof profile.top_repos === "string"
        ? JSON.parse(profile.top_repos)
        : profile.top_repos;

    res.status(200).json({ message: "Profile found", data: profile });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch profile", details: err.message });
  }
};

// DELETE /api/profiles/:username
const deleteProfile = async (req, res) => {
  const { username } = req.params;
  try {
    const [result] = await pool.execute("DELETE FROM profiles WHERE username = ?", [username]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: `Profile '${username}' not found` });
    }

    res.status(200).json({ message: `Profile '${username}' deleted successfully` });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete profile", details: err.message });
  }
};

module.exports = { analyzeProfile, getAllProfiles, getOneProfile, deleteProfile };

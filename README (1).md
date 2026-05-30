# GitHub Profile Analyzer API

A backend service that analyzes GitHub user profiles using the GitHub public API and stores useful insights in a MySQL database.

## Tech Stack
- Node.js
- Express.js
- MySQL
- GitHub Public API
- Deployed on Railway

---

## Features
- Fetch public GitHub profile data by username
- Store insights: followers, repos, stars, top repos, most used language, profile score
- Profile score calculated out of 100
- Get all analyzed profiles (with pagination & language filter)
- Get single profile by username
- Delete a profile

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API info & available endpoints |
| POST | `/api/analyze/:username` | Fetch & store GitHub profile |
| GET | `/api/profiles` | Get all stored profiles |
| GET | `/api/profiles/:username` | Get single profile |
| DELETE | `/api/profiles/:username` | Delete a profile |

### Query Parameters for GET /api/profiles
- `?language=JavaScript` — filter by most used language
- `?page=1&limit=10` — pagination

---

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/github-profile-analyzer.git
cd github-profile-analyzer
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```
Fill in your MySQL credentials and optional GitHub token in `.env`.

### 4. Set up the database
Run `schema.sql` in your MySQL instance:
```bash
mysql -u root -p < schema.sql
```

### 5. Start the server
```bash
npm start
# or for development
npm run dev
```

Server runs on `http://localhost:3000`

---

## Example Usage

### Analyze a GitHub profile
```
POST /api/analyze/torvalds
```
Response:
```json
{
  "message": "Profile for 'torvalds' analyzed and stored successfully",
  "data": {
    "username": "torvalds",
    "name": "Linus Torvalds",
    "public_repos": 7,
    "followers": 230000,
    "total_stars": 18000,
    "most_used_language": "C",
    "profile_score": 95,
    "top_repos": [...]
  }
}
```

---

## Deployment
This API is deployed on **Railway**.

Live URL: `https://your-app.railway.app`

---

## Database Schema
See `schema.sql` for the full database schema.

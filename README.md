# ⚡ CF Visualizer — Codeforces Intelligence Platform
AI-powered competitive programming analytics, coaching, and recommendations.

## Features
| Section | What it does |
|---------|-------------|
| **Overview** | Profile card, key stats, trend summary |
| **Submissions** | Verdict breakdown, language stats, graveyard, hourly heatmap |
| **Rating** | Rating graph with rank bands, linear trend, prediction calculator |
| **Skills** | Radar chart, tag mastery levels, weak/strong areas |
| **Contests** | Full history, delta chart, streak tracking, consistency score |
| **Activity** | GitHub-style 52-week heatmap, streak counter |
| **Recommendations** | AI-scored problem queue based on weak tags + growth zone |
| **Goals** | Target rank selector, skills checklist, 4-week sprint plan |
| **Compare** | Multi-user side-by-side stats + overlaid rating graphs |
| **AI Coach** | Groq-powered chat coach with full stat context, proxied server-side |
| **Achievements** | 10 badges, XP system, level tracker |

## Architecture
The app is split into two independently containerized services:
- **`/` (frontend)** — React 18 + Vite, built and served via Nginx
- **`/server` (backend)** — Express API that proxies all Groq AI calls, keeping the API key server-side and never exposed to the browser

## Setup (Local, without Docker)

**Frontend**
```bash
npm install
cp .env.example .env
# Edit .env and set VITE_API_BASE_URL=http://localhost:4000
npm run dev
# Open http://localhost:5173
```

**Backend**
```bash
cd server
npm install
cp .env.example .env
# Edit .env and set GROQ_API_KEY=your_key_here
npm run dev
# Runs on http://localhost:4000
```

## Setup (Docker — recommended)
```bash
# 1. Add your Groq API key
cp server/.env.example server/.env
# Edit server/.env and set GROQ_API_KEY=your_key_here

# 2. Build and run both services
docker compose up --build

# 3. Open http://localhost:5173
# Backend health check: http://localhost:4000/api/health
```

## Usage
1. Enter any Codeforces handle on the landing page
2. Data is cached for 1 hour (localStorage) to respect API rate limits
3. Click "Try demo" to load `tourist`'s profile instantly
4. All 11 sections are accessible via the left sidebar

## Tech Stack
- **React 18** + Vite — frontend
- **Recharts** — all charts and graphs
- **Tailwind CSS** — styling
- **Express** — backend proxy server
- **Groq API** (`llama-3.3-70b-versatile`) — AI Coach, called server-side only
- **Codeforces Public API** — all data
- **Docker + docker-compose** — containerization and orchestration
- **GitHub Actions** — CI/CD (install, build, Docker image verification on every push)

## Deployment
```bash
# Docker (recommended) - deploy both containers to any host supporting docker-compose
docker compose up --build -d

# Or deploy separately:
# Frontend: npm run build, deploy dist/ to Vercel, Netlify, or any static host
#   - Set VITE_API_BASE_URL to your deployed backend's URL
# Backend: deploy server/ to Render, Railway, or any Node host
#   - Set GROQ_API_KEY in your deployment environment variables
```

## Security Notes
- The AI Coach API key was previously exposed client-side (`VITE_GROQ_API_KEY`); it has since been moved server-side via an Express proxy (`/api/coach`) so it never reaches the browser bundle
- The Groq endpoint is rate-limited (15 req/min per IP) to prevent abuse

## Other Notes
- The Codeforces API is public — no auth needed for profile data
- AI Coach requires a Groq API key configured on the backend; all other features work without it
- Submissions fetch up to 10,000 — may take a few seconds for active users
- Problem recommendations require fetching the full problemset (~2–3 seconds)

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
| **AI Coach** | Claude-powered chat coach with full stat context |
| **Achievements** | 10 badges, XP system, level tracker |

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Add your Anthropic API key (for AI Coach)
cp .env.example .env
# Edit .env and set VITE_ANTHROPIC_API_KEY=sk-ant-...

# 3. Start dev server
npm run dev

# 4. Open http://localhost:5173
```

## Usage

1. Enter any Codeforces handle on the landing page
2. Data is cached for 1 hour (localStorage) to respect API rate limits
3. Click "Try demo" to load `tourist`'s profile instantly
4. All 11 sections are accessible via the left sidebar

## Tech Stack

- **React 18** + Vite
- **Recharts** — all charts and graphs  
- **Tailwind CSS** — styling
- **Claude API** (`claude-sonnet-4-20250514`) — AI Coach
- **Codeforces Public API** — all data

## Deployment (Vercel)

```bash
npm run build
# Deploy the dist/ folder to Vercel, Netlify, or any static host
# Set VITE_ANTHROPIC_API_KEY in your deployment environment variables
```

## Notes

- The Codeforces API is public — no auth needed for profile data
- AI Coach requires an Anthropic API key; all other features work without it
- Submissions fetch up to 10,000 — may take a few seconds for active users
- Problem recommendations require fetching the full problemset (~2–3 seconds)

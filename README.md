# LinkedIn GTM Agent

Production-ready SaaS starter for automating founder-led LinkedIn outbound using:

- Next.js 15 + TypeScript + Tailwind CSS
- PostgreSQL (simple email/password auth stored in DB)
- OpenRouter free models with automatic fallback
- Playwright scraper service
- Vercel deployment

## AI Model Routing (Free-Only)

- Lead scoring: `deepseek/deepseek-r1:free` fallback `mistralai/mistral-7b-instruct:free`
- Personalized messages: `meta-llama/llama-3.3-70b-instruct:free` fallback `qwen/qwen3-32b:free`
- Inbox assistant: `qwen/qwen3-32b:free` fallback `meta-llama/llama-3.3-70b-instruct:free`
- Enrichment/extraction: `mistralai/mistral-7b-instruct:free` fallback `qwen/qwen3-32b:free`

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create env file:
```bash
cp .env.example .env.local
```

3. Fill `.env.local`:
```env
OPENROUTER_API_KEY=
DATABASE_URL=postgres://postgres:postgres@localhost:5432/linkedin_gtm_agent
NEXT_PUBLIC_SITE_URL=http://localhost:3000
APP_AUTH_SECRET=change-this-in-production
```

4. Create tables and seed sample data in Postgres:
```bash
psql "$DATABASE_URL" -f db/schema.sql
```

5. Install Playwright browser:
```bash
npm run playwright:install
```

6. Start app:
```bash
npm run dev
```

## App Routes

- `/` marketing landing page
- `/login` simple email/password login
- `/dashboard` analytics overview
- `/leads` lead management table
- `/personalization` AI DM generator
- `/inbox` AI reply assistant

## API Routes

- `POST /api/scrape` scrape LinkedIn post engagers
- `POST /api/score` AI lead scoring
- `POST /api/personalize` AI DM generation
- `POST /api/inbox` AI inbox assistant
- `GET/POST /api/watchlist` manage influencer watchlist
- `POST /api/automation/run` run daily healthcare GTM pipeline now
- `GET /api/automation/runs` recent pipeline runs
- `GET/PATCH /api/outreach/queue` review queue and update send/reply statuses

## Production Notes

- All AI models are free OpenRouter models only.
- Middleware protects app routes for authenticated users.
- Passwords are stored hashed + salted in `app_users`.
- Deploy to Vercel free tier with the same env vars and a hosted Postgres `DATABASE_URL`.

## Daily Automation Flow

1. Read top 20 active influencer profiles from `watchlist_influencers`.
2. Extract net new engagers (dedupe by LinkedIn URL).
3. Score each engager for healthcare ICP fit.
4. Insert qualified leads into `leads`.
5. Generate DM copy and push into `outreach_queue`.
6. Track each run in `pipeline_runs`.

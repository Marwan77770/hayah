# HAYAH — Smart Circular Waste & Expert System Platform

React + Vite frontend, Python rule-based expert system (Vercel Python functions), and a Gemini-powered chatbot (Vercel Node function).

## Deploy on Vercel
1. Push this folder to a GitHub repo.
2. Vercel → Add New Project → import the repo (Framework: Vite is auto-detected).
3. Add Environment Variable `GEMINI_API_KEY` (optional `GEMINI_MODEL`).
4. Deploy.

## Run locally
```
npm install
cp .env.example .env.local   # put your GEMINI_API_KEY
npm run dev                  # Express dev server + Vite + python3
```

## Structure
- `src/` — React app
- `api/` — Vercel serverless functions (`chat.ts`, `python/*.py`, `health.py`)
- `python_engine/` — expert system, route optimizer, impact calculator (`web.py` = Vercel adapter, `cli.py` = local CLI)
- `dev-server.ts` — local-only Express server (not used on Vercel)

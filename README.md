# CoWorks — AI-Powered Workforce Intelligence Platform

A full-stack implementation of the CoWorks architecture spec: one shell, four
role-based portals (Candidate, Employee, Manager, Executive), backed by a real
API and database. Everything is functional end-to-end — resumes turn into
skills, tasks turn into scores, team formation runs a real matching algorithm,
risk flags are computed from actual workload/check-in data, and the What-If
Simulator recalculates live.

## Stack

- **Backend**: Node.js, Express, SQLite via Node's built-in `node:sqlite`
  module (requires **Node 22.5+**) — no native compilation, no build tools
  needed on any OS. No auth server — session is mocked (see "Auth" below) so
  you can focus on the product.
- **Frontend**: React 18, Vite, React Router, Tailwind CSS.
- **"AI" engine**: `backend/src/scoring.js` — deterministic, explainable
  heuristic models standing in for the skill graph / compatibility / risk /
  simulation models described in the spec. Every score returns a `why` so the
  UI can show its reasoning, per the spec's "every AI score needs a why" rule.

## Quick start

You need two terminals (backend + frontend), Node 18+.

**1. Backend**
```bash
cd backend
npm install
npm start
```
This starts the API on `http://localhost:4000` and creates `backend/coworks.db`
on first run, seeded with a realistic mock org: 6 departments, ~30 employees,
14 candidates, a skills taxonomy, and 6 months of wellbeing check-ins. Data is
deterministic (same seed every time) — delete `coworks.db` (or run
`npm run reset-db`) to regenerate it.

**2. Frontend** (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. The frontend expects the API at
`http://localhost:4000` (hardcoded in `frontend/src/lib/api.js` — change the
`BASE` constant if you run the API elsewhere).

## What's implemented

### Candidate Portal (pre-hire)
Job listing → resume upload (drag/drop, simulated parsing) → AI-extracted
skills checklist (editable, confidence-tagged) → auto-generated tasks per
skill → distraction-free task runner → Skill Confidence Score results with
per-skill reasoning → application status tracker. Applications are remembered
in `localStorage` so refreshing doesn't lose your candidate's history.

### Employee Hub (post-hire, self-serve)
Dashboard, skill graph (verified vs. self-claimed), career roadmap with
readiness %, learning paths filtered by your actual skill gaps, mentor
matching with reasoning, a private wellbeing check-in with a mood trend chart,
and a profile with privacy controls.

### Manager Console (team-level)
Dashboard, team composition heatmap (skills × workload), **AI Team
Formation** (pick required skills + a project brief, get three ranked team
combinations — best skill match / fastest to start / balanced — each with a
trade-off explanation), Team Intelligence (workload/disengagement/conflict
flags framed as "worth a check-in," each with a why), a ranked hiring table,
and exportable-style team reports.

### Executive / CHRO Command Center
Org dashboard, department health, a skill-readiness matrix (departments ×
critical skills, gap-severity colored), workforce risk aggregated by
department, a **What-If Simulator** (sliders for hires/attrition/restructuring
→ live before/after impact on skill coverage, cost, and team health), and a
leadership pipeline with succession readiness per role.

### Cross-cutting
- Role switcher in the top bar — same person can move between all four
  portals without re-authenticating, per the spec.
- One visual language across portals: a shared "confidence ring" gauge is
  reused for every AI-derived score (Skill Confidence, compatibility, skill
  readiness, risk index) so scoring always feels like the same trustworthy
  gesture.
- Calm, low-chroma palette (muted teal/amber/clay, not a gamified scoreboard)
  per the spec's design rules.

## Auth (mocked, by design)

There's no real login screen. `POST /api/auth/login` returns a demo employee
and a demo manager from the seeded data, and the frontend's role switcher
lets you jump between Candidate / Employee / Manager / Executive views
instantly — this keeps the demo focused on the actual product surface
described in the spec rather than building SSO. Swapping in real auth
(Auth0, Clerk, or your own JWT layer) would mean adding a `users` table,
protecting routes with middleware, and having the frontend read a real
session instead of `useApp()`'s mock context.

## Architecture notes / where the "AI" really is heuristics

This is a working product, not a fine-tuned ML system — that would need real
training data. Instead, `backend/src/scoring.js` implements each model as an
explainable, deterministic function so the product experience (scores,
rankings, flags, simulations) is fully real, even though the underlying
"intelligence" is rule-based:

- **Skill Confidence Score**: task completion score → band (strong/moderate/
  emerging), averaged for an overall fit label.
- **Team compatibility**: skill-coverage % + verified-skill bonus +
  availability (inverse of workload), weighted and combined.
- **Team Formation**: three greedy set-cover strategies over the compatibility
  score (skill-first, availability-first, balanced).
- **Risk flags**: threshold rules over workload hours, 3-checkin mood trend,
  and tenure — each flag carries the specific numbers that triggered it.
- **What-If Simulator**: linear deltas on headcount/coverage/cost/health
  based on hires, attrition %, and restructuring %.

Swapping any of these for a real model later just means replacing the
function body in `scoring.js` — the API contract (`{ score, why }` shapes)
stays the same, so the frontend wouldn't need to change.

## Project structure

```
coworks/
├── backend/
│   └── src/
│       ├── server.js      # all REST routes
│       ├── db.js          # SQLite connection + bootstrap
│       ├── seedData.js    # deterministic mock org/candidate generator
│       └── scoring.js     # the heuristic "AI" models
└── frontend/
    └── src/
        ├── App.jsx                 # routes + shell
        ├── context/AppContext.jsx  # mock session + role switching
        ├── components/shell/       # TopBar, Sidebar, nav config
        ├── components/ui/          # Card, Badge, RingGauge, etc.
        └── pages/
            ├── candidate/
            ├── employee/
            ├── manager/
            └── executive/
```

## Known limitations

- Requires **Node 22.5 or newer** (for the built-in `node:sqlite` module).
  Check with `node -v`; if it's older, update Node from nodejs.org. This
  avoids the native-compilation headaches (Visual Studio Build Tools on
  Windows, Xcode Command Line Tools on Mac) that packages like
  `better-sqlite3` require.
- Auth is mocked (see above).
- The SQLite database is a single file — fine for a demo/prototype, swap for
  Postgres for anything multi-user or production.
- "AI" is explainable heuristics, not trained models (see above) — the
  product surface and API shape are real and swap-compatible with a real
  model later.
- No file storage for actual resume uploads — the upload UI is real but the
  "parsing" step generates plausible skills from the role's expected skill
  set rather than reading the actual PDF.

# Study Sprint — Smart Study Planner

A warm, minimal, **neumorphism-inspired** smart study planner built as a frontend-first web application. Designed to work seamlessly on both phones and laptops, with **zero login** and **browser-only persistence** (`localStorage`).

## Color Palette

- **60% Dominant Base:** Warm Cream / Sand (`#F0ECE4`) — calm, paper-like stationery surface
- **30% Secondary Structure:** Terracotta (`#C26D53`) & Sage Green (`#84A98C`) — primary actions, charts, progress & alert states
- **10% Accent Pop:** Deep Slate Navy (`#2B3A4A`) — high-contrast anchors, active toggles, typography & streak badge

## Mandatory Features Implemented

| ID | Feature | What it does |
| --- | --- | --- |
| **F1** | **Add Study Entry** | Log `Date`, `Subject` (preset + custom), optional `Topic / Notes`, `Minutes Studied` (quick-pick chips + validation), and `Confidence` (1–5). Rejects blanks, negative/zero minutes, invalid calendar dates, and future dates. |
| **F2** | **Saved History** | Displays every saved session newest-first. Persists automatically in browser `localStorage` across refreshes and restarts — no account or backend needed. |
| **F3** | **Edit & Delete** | Edit any saved entry or delete it with confirmation. Dashboard totals, charts, weakest subject, goal progress, and smart alerts recalculate immediately. |
| **F4** | **Filter & Search** | Search by subject or topic, filter by subject dropdown, and filter by date range (`All Time`, `Last 7 Days`, `Last 30 Days`, or `Custom Range`). |
| **F5** | **Goal & Dashboard** | Set an editable weekly study-hours target (`0.5`–`168` hrs/week). View total hours in the last 7 days (today + 6 prior days), goal progress bar, weakest subject (lowest average confidence), **Study Time per Subject** chart (`7 Days` / `All Time`), and **Daily Rhythm** chart. |
| **F6** | **Smart Alerts** | Dynamic alerts that adapt instantly as data changes: (1) date-based inactivity alert when a tracked subject hasn’t been studied in 3+ days, (2) weekly target check-in showing hours remaining (or celebrating completion), and (3) confidence coaching alert for your weakest subject. |

## Privacy & Sample Data

- No personal data is collected or transmitted anywhere; all records stay in your browser’s `localStorage`.
- On first load, Study Sprint asks for your first name (or nickname) and weekly study goal so alerts and progress feel personal.
- Includes **three start options**: Log a Session, Load Sample Data (purely fictional sessions anchored to today), or **Try Walkthrough** (interactive live trial mode with step-by-step coach commentary).
- Includes a live **Focus Timer** stopwatch: pick a subject & topic (e.g., Physics · Kinematics), start studying, and when you stop, it saves the **exact locked timer duration** and only asks for your confidence rating (1–5).
- Includes a **Notifications column** (bell icon) logging quota remaining, inactivity revision reminders, studied sessions, streak milestones, low-confidence alerts, and exam prep nudges.
- Includes **Exam Countdown**: enter an exam date and subjects to see days remaining, per-subject study progress, and automatic reminders for the least-studied exam subject.
- Includes **Manage Your Data**: Download a `.json` backup (or copy JSON), Import/paste a backup to transfer between devices (Merge or Replace), or Delete all local data.
- No API keys, passwords, or secrets are used in this repository.

## Tech Stack, Libraries & AI Tools Used

Per project submission requirements:

- **Framework & Build:** React 19, TypeScript, Vite 6
- **Styling:** Tailwind CSS v4 + custom warm neumorphic CSS utilities (`DM Sans` & `Fraunces` via Google Fonts)
- **Charts:** Recharts
- **Icons:** Lucide React
- **Hosting Ready:** Vercel (`vercel.json` SPA rewrite included) & GitHub
- **AI Assistant Used:** Google Antigravity (Gemini) — used for architecture, UI/UX design implementation, validation logic, and documentation.

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deploy to GitHub + Vercel

1. Push this folder to a new public GitHub repository.
2. Open [Vercel](https://vercel.com), import the GitHub repo.
3. Vercel automatically detects **Vite** (`npm run build`, output directory `dist`).
4. Click **Deploy** — no environment variables required.

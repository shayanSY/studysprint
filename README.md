# Study Sprint — Smart Study Planner



**StudySprint** is a smart, frontend-first study planner built to help students stay consistent, organize their revision, and understand where their time goes. Designed to work smoothly on both mobile phones and laptops, StudySprint requires **no account, no sign-up, and no backend server**—just open it and start tracking your study sessions, weekly targets, exam readiness, and revision reminders in one calm workspace.

---

## Core Features

### Mandatory Study Planner Features

| ID | Feature | Description |
| --- | --- | --- |
| **F1** | **Add Study Entry** | Log each study session with **Date**, **Subject** (preset or custom), optional **Topic / Notes**, **Minutes Studied**, and a **Confidence Rating (1–5)**. Built-in validation rejects blank inputs, zero/negative minutes, impossible calendar dates, and future dates. |
| **F2** | **Saved History** | Displays every saved session newest-first. All records persist automatically in the browser via `localStorage` across refreshes and restarts without requiring an account or database. |
| **F3** | **Edit & Delete** | Update or remove any saved record with confirmation dialogs. Dashboard totals, charts, weekly goal progress, weakest subject status, and smart alerts recalculate immediately. |
| **F4** | **Filter & Search** | Search sessions by subject, topic, or date, filter by subject, and narrow down by date range (`All Time`, `Last 7 Days`, `Last 30 Days`, or `Custom Range`) with live totals and one-click reset. |
| **F5** | **Goal & Dashboard** | Set a custom weekly study-hours target (`0.5–168` hours/week). Track total hours studied over the last 7 days (today plus the 6 prior days), goal completion percentage, **Study Time per Subject** (`7 Days` / `All Time`), **Daily Rhythm**, and **Weakest Subject** (automatically shows a positive message when every subject averages `4.0/5` or higher). |
| **F6** | **Smart Alerts** | Dynamic, personalized insights that adapt immediately as data changes: detects subjects inactive for **3+ days**, calculates remaining hours toward the weekly goal, flags the lowest-confidence subject (when below `4.0/5`), and highlights the least-studied subject for upcoming exams. |

### Additional Features

- **Personalized Onboarding & 3-Option Start Hub:** On first visit, students enter their name (or nickname) and weekly study target, then choose between **Log Session**, **Load Sample Data**, or **Start Interactive Tour**.
- **Interactive Guided Tour:** Launches a temporary fictional dataset with a 6-step walkthrough explaining every feature while letting users interact live. Sample tour data is removed automatically when the tour ends.
- **Live Focus Timer (Stopwatch):** Select a subject and topic, start studying, and pause or resume accurately using real timestamps. Stopping locks the exact elapsed timer duration (no manual editing) and asks for a post-session confidence rating (`1–5`) before saving.
- **Notifications Column:** Dedicated slide-out log (accessible from the bell icon) storing studied sessions, timer completions, streak milestones, weekly quota updates, inactivity reminders, low-confidence nudges, and exam prep alerts with category filters and **Mark all read**.
- **Exam Countdown & Prep Tracker:** Enter an exam name, date (via natural-text **auto-detect** or the built-in **tappable calendar**), and included subjects. Displays days remaining, compares study time across exam subjects, and alerts you to whichever subject has been studied the least.
- **Backup, Import & Delete Data:** Download a portable `.json` backup (or copy the JSON directly), restore or merge it on another device by uploading a file or pasting the backup text, or permanently delete all local data.

---

## Privacy & Data Handling

StudySprint is designed with **local-only privacy by default**:

- **No accounts or servers:** There is no login, cloud database, analytics tracker, or third-party backend receiving student data.
- **Browser-stored records:** All study sessions, weekly goals, exam countdowns, notifications, and optional first-name preferences remain exclusively in your browser’s `localStorage`.
- **Portable user control:** Users can export, copy, import, or completely erase their data at any time from the **Manage Your Data** modal.
- **Fictional sample data only:** Any sample data used during onboarding or the interactive tour is entirely fictional and generated locally in the browser.
- **Zero secrets:** This repository contains no API keys, passwords, tokens, or environment secrets.

---

## Tech Stack, Libraries & AI Tools Used

### AI Tool
- **Google Antigravity** — used as the AI development tool for building and refining this application.

### Frameworks & Libraries
- **React 19** & **TypeScript** — component architecture and type safety
- **Vite 6** — development server and production bundling
- **Tailwind CSS v4** — responsive styling and layout utilities
- **Recharts** — interactive subject and daily rhythm charts
- **Lucide React** — UI icon set
- **Google Fonts** (`Fraunces` & `DM Sans`) — typography

---

## Running Locally

```bash
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

---

## Deployment (GitHub + Vercel)

1. Push this repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com).
3. Vercel automatically detects **Vite** (`npm run build`, output directory `dist`).
4. Deploy—no environment variables are required (`vercel.json` is included for SPA routing).


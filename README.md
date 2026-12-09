# My Growth Space 🌱

A calm, pastel personal growth app for goals, habits, journaling and mood tracking.
Built with React, Vite and Tailwind CSS, and installable as an app (PWA) that works offline.

## Features

- **Dashboard** — today at a glance: habits, mood check-in, goal progress, affirmation and a quick reflection.
- **Goals** — goals with categories, target dates, a "why" and step-by-step progress.
- **Habits** — daily habits with a 7-day strip, streaks and a 12-week heatmap.
- **Journal** — daily prompts, moods, tags, search and entries grouped by month.
- **Mood** — check-ins with feelings and factors, a mood calendar, a 30-day trend and insights.
- **PWA** — install to your home screen, works offline, with shortcuts and update notices.

All data is saved in the browser (localStorage) on each device.

## Getting started

```bash
npm install
npm run dev        # development server at http://localhost:5173
```

## Scripts

| Command                  | What it does                                                    |
| ------------------------ | --------------------------------------------------------------- |
| `npm run dev`            | Start the development server                                    |
| `npm run build`          | Build the production app (with service worker) into `dist/`     |
| `npm run preview`        | Serve the built app locally to test offline/PWA features        |
| `npm run lint`           | Check the code with oxlint                                      |
| `npm run generate-icons` | Regenerate app icons from `public/logo.svg`                     |

## Project structure

```
src/
  pages/       Dashboard, Goals, Habits, Journal, Mood
  components/  Layout, cards, forms and the update notice
  hooks/       Data + saving for each feature (useGoals, useHabits, …)
  data/        Starter content, prompts, categories and colours
  utils/       Date helpers
```

The pastel theme (lavender, blush pink and cream) lives in `src/index.css`.

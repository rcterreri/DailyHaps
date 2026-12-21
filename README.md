# DailyHaps

A personal, all-in-one daily habit tracker, built to live on my phone. One tap per habit, a calendar that shows how consistent I've actually been, and the book I'm reading, all in one place.

<p>
  <img src="docs/screenshots/today.png" width="200" />
  <img src="docs/screenshots/month.png" width="200" />
  <img src="docs/screenshots/week.png" width="200" />
  <img src="docs/screenshots/books.png" width="200" />
</p>

## What it does

### Daily goals
Every day has six goals:

| Goal | How it's logged | Done when |
|---|---|---|
| 💧 Water | +8 / +16 / +32 oz buttons | 128 oz (1 gallon) |
| 📖 Reading | +5 / +10 / +20 page buttons | 20 pages |
| ✝️ Bible | tap to check, optional note (passage) | checked |
| 🔥 Prayer | tap to check, optional note | checked |
| 🏋️ Gym / Exercise | tap to check, optional note (workout) | checked |
| 🥗 Diet | tap to check, optional note | checked |

Tap a number (like `48 / 128 oz`) to type an exact amount. The **−** button undoes the last small step.

### Three tabs
- **Today**: today's goals, a progress ring (x/6), and a 🔥 streak of *perfect days* (all six goals hit). The streak doesn't break while today is still in progress.
- **Calendar**: zooms like Google Calendar:
  - **Month**: split into week bands. Each day has a ring showing how much of it got done; gold means a perfect day. Each week shows its score. Swipe or use the arrows to change months.
  - **Week**: tap a week to see a goal × day grid (✓ = done, partial ring = partway) plus a per-goal tally for the week.
  - **Day**: tap any day to view or edit it (fill in a day you forgot to log). Swipe to move day to day.
- **Books**: the book you're currently reading (cover, % done, pages left, days to finish at 20/day), other books in progress, and a shelf of finished books. Search uses the free [Open Library](https://openlibrary.org) catalog, or you can add a book manually.

**Reading is connected to Books:** pages you log on the Reading goal also move the bookmark in your current book.

## Install on your phone

The app is a PWA (a website that installs like an app and works offline). Once hosting is set up (see below), open your Vercel link (e.g. `https://dailyhaps.vercel.app`) on your phone:

- **iPhone**: open in **Safari**, tap Share, then **Add to Home Screen**.
- **Android**: open in Chrome, open the menu, then **Install app**.

It opens full-screen with its own icon. Every `git push` to `main` redeploys it, and the phone picks up the new version the next time the app opens (close and reopen it once if you don't see the change).

**Your data lives on your phone** (in the browser's local storage for this site). It isn't sent anywhere. Note: deleting the home-screen app or clearing Safari website data erases it. Backup/export is on the roadmap.

## Turn on hosting (one time)

The repo is private, so it's hosted on [Vercel](https://vercel.com) (free for private repos) instead of GitHub Pages.

1. Sign up at **vercel.com** with **Continue with GitHub**.
2. **Add New → Project**, then import **DailyHaps**. If it isn't listed, click "Adjust GitHub App Permissions" and give Vercel access to the repo.
3. Vercel detects **Vite** on its own (build `npm run build`, output `dist`). Click **Deploy**.
4. About a minute later you get a link like `https://dailyhaps.vercel.app`. That's the app.

From then on, every push to `main` redeploys automatically. The GitHub Actions workflow (`.github/workflows/ci.yml`) runs the tests and a build on every push, so a broken change shows up as a red ❌ on GitHub.

> Vercel preview/production links are public by default. Anyone with the link can open the app, but they'd only see an empty app: your data stays on your phone.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for dates + scoring
npm run build    # production build into dist/
```

## How the code is organized

```
src/
  goals.js               ← THE list of daily goals. Edit here to add/change a goal.
  App.jsx                app shell + bottom tabs
  styles.css             all styling; theme colors at the top (:root)
  screens/
    TodayScreen.jsx      today's goals + streak
    CalendarScreen.jsx   month → week → day zoom
    BooksScreen.jsx      current book, add-book search, finished shelf
  components/
    DayView.jsx          one day's goal cards (used by Today and Calendar)
    GoalCard.jsx         a single goal (count or checkbox)
    Ring.jsx, Icon.jsx, BookCover.jsx, Sheet.jsx
  store/AppState.jsx     all data + actions, saved to localStorage
  lib/
    dates.js             date helpers (week start day lives here)
    score.js             progress, perfect days, streaks
    bookSearch.js        Open Library search
  tests/                 vitest unit tests
```

### Common changes
- **Add or change a goal**: edit `src/goals.js`. It shows up on Today, the calendar grid, and in scoring automatically. `type: 'count'` goals need `target`, `unit`, `steps`; `type: 'check'` goals can have a `notePlaceholder`.
- **Change colors/theme**: the `:root` variables at the top of `src/styles.css`; each goal's color is in `goals.js`.
- **Weeks start on Monday**: set `WEEK_STARTS_ON = 1` in `src/lib/dates.js`.
- **App icon**: edit `public/icons/icon.svg`, then run `npm run icons`.

## Changelog
See [CHANGELOG.md](CHANGELOG.md). This app is built a version at a time.

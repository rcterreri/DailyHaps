# Notes for Claude

Personal habit-tracker PWA (React 18 + Vite + vite-plugin-pwa), hosted on GitHub Pages (https://rcterreri.github.io/DailyHaps/) by `.github/workflows/deploy.yml`, which tests, builds and deploys on push to main. The owner builds it up one version at a time: make the change asked for, don't add unrequested features.

- Goals are data-driven from `src/goals.js`; screens read from it, so never hard-code goal ids in UI.
- All state is in `src/store/AppState.jsx`, persisted to localStorage key `dailyhaps:v1`. Don't break existing saved data: add fields with defaults, or migrate.
- Styling is plain CSS in `src/styles.css` with theme variables in `:root`. Dark theme, gold accent.
- Mobile-first (iPhone, Safari). Test at a phone viewport. Respect safe-area insets.
- Run `npm test` and `npm run build` before committing. Update README.md and CHANGELOG.md with each version.

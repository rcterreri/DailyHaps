// ── The daily goals ──────────────────────────────────────────────────────────
// This list is the single source of truth. Add, remove or reorder a goal here
// and it shows up everywhere: Today, Calendar (month/week/day) and scoring.
//
//   type 'count' → logged as a number, done when value >= target
//   type 'check' → done / not done, with an optional note
//   biblePlan    → shows that day's Bible-in-a-Year readings on the card
//   icon         → a key from src/components/Icon.jsx

export const GOALS = [
  {
    id: 'water', label: 'Water', detail: '1 gallon', icon: 'drop', color: '#5AA9FF',
    type: 'count', target: 128, unit: 'oz', steps: [8, 16, 32],
  },
  {
    id: 'reading', label: 'Reading', detail: '20 pages', icon: 'book', color: '#F0A35E',
    type: 'count', target: 20, unit: 'pages', steps: [5, 10, 20], linkedToBook: true,
  },
  {
    id: 'bible', label: 'Bible', detail: 'Bible in a Year', icon: 'scroll', color: '#B794F6',
    type: 'check', notePlaceholder: 'Thoughts on today\'s reading',
    // Biblica's 365-day plan (src/lib/biblePlanData.js). Day 1 = start.
    biblePlan: { start: '2026-12-21', version: 'NIV' },
  },
  {
    id: 'prayer', label: 'Prayer', detail: 'Time with God', icon: 'flame', color: '#F5CF5B',
    type: 'check', notePlaceholder: 'Prayer focus (optional)',
  },
  {
    id: 'gym', label: 'Gym / Exercise', detail: 'Move your body', icon: 'dumbbell', color: '#4FD18B',
    type: 'check', notePlaceholder: 'What did you do? — e.g. Push day, 3mi run',
  },
  {
    id: 'diet', label: 'Diet', detail: 'Hit your food goal', icon: 'leaf', color: '#FF7B72',
    type: 'check', notePlaceholder: 'How did you eat today?',
  },
  {
    id: 'creatine', label: 'Creatine', detail: 'Daily scoop', icon: 'zap', color: '#38D9C4',
    type: 'check',
  },
  {
    id: 'pills', label: 'Pills', detail: 'Vitamins & supplements', icon: 'pill', color: '#F783AC',
    type: 'check', notePlaceholder: 'Which ones? (optional)',
  },
];

export const GOAL_BY_ID = Object.fromEntries(GOALS.map(g => [g.id, g]));

import { BIBLE_BOOKS, BIBLE_PLAN } from './biblePlanData.js';
import { parseKey } from './dates.js';

// Which day of the plan a date falls on (0-based), or null before the start.
// After day 365 it loops back to day 1, like the widget did.
export function planDayIndex(dayKey, startKey) {
  const diff = Math.round((parseKey(dayKey) - parseKey(startKey)) / 86400000);
  if (diff < 0) return null;
  return diff % BIBLE_PLAN.length;
}

// { day: 1, total: 365, readings: [{ label, ref }, ...], url } or null.
export function readingsFor(dayKey, { start, version = 'NIV' }) {
  const idx = planDayIndex(dayKey, start);
  if (idx == null) return null;
  const [ot, nt, wisdom] = BIBLE_PLAN[idx];
  return {
    day: idx + 1,
    total: BIBLE_PLAN.length,
    readings: [
      { label: 'Old Testament', ref: ot },
      { label: 'New Testament', ref: nt },
      { label: wisdom.startsWith('Proverbs') ? 'Proverbs' : 'Psalm', ref: wisdom },
    ],
    url: `https://www.biblegateway.com/passage/?search=${encodeURIComponent([ot, nt, wisdom].join('; '))}&version=${version}`,
  };
}

// "Genesis 1, Genesis 2:1-17" → "Genesis 1, 2:1-17"
export function compactRef(ref) {
  let last = null;
  return ref.split(', ').map(part => {
    const book = BIBLE_BOOKS.find(b => part.startsWith(b + ' '));
    if (book && book === last) return part.slice(book.length + 1);
    if (book) last = book;
    return part;
  }).join(', ');
}

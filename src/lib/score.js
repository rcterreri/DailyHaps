import { GOALS } from '../goals.js';
import { addDays, dateKey } from './dates.js';

// Progress for one goal on one day, 0..1.
export function goalProgress(goal, day = {}) {
  if (goal.type === 'count') return Math.min(1, (day[goal.id] || 0) / goal.target);
  return day[goal.id] ? 1 : 0;
}

export function isGoalDone(goal, day) {
  return goalProgress(goal, day) >= 1;
}

export function doneCount(day, goals = GOALS) {
  return goals.filter(g => isGoalDone(g, day)).length;
}

// Overall day completion 0..1 (count goals contribute partial credit).
export function dayProgress(day, goals = GOALS) {
  if (!day) return 0;
  return goals.reduce((s, g) => s + goalProgress(g, day), 0) / goals.length;
}

export function isPerfect(day, goals = GOALS) {
  return !!day && doneCount(day, goals) === goals.length;
}

// Consecutive perfect days ending today (today counts only once it's perfect,
// so the streak isn't "broken" just because the day isn't finished yet).
export function perfectStreak(days, from, goals = GOALS) {
  let cursor = isPerfect(days[dateKey(from)], goals) ? from : addDays(from, -1);
  let n = 0;
  while (isPerfect(days[dateKey(cursor)], goals)) { n++; cursor = addDays(cursor, -1); }
  return n;
}

// Same idea, for a single goal.
export function goalStreak(days, goal, from) {
  let cursor = isGoalDone(goal, days[dateKey(from)]) ? from : addDays(from, -1);
  let n = 0;
  while (isGoalDone(goal, days[dateKey(cursor)])) { n++; cursor = addDays(cursor, -1); }
  return n;
}

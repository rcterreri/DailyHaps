import { describe, expect, it } from 'vitest';
import { GOALS, GOAL_BY_ID } from '../goals.js';
import { dateKey } from '../lib/dates.js';
import { dayProgress, doneCount, goalProgress, isPerfect, perfectStreak } from '../lib/score.js';

const perfect = { water: 128, reading: 20, bible: true, prayer: true, gym: true, diet: true, creatine: true, pills: true };

describe('score', () => {
  it('gives partial credit for count goals', () => {
    expect(goalProgress(GOAL_BY_ID.water, { water: 64 })).toBe(0.5);
    expect(goalProgress(GOAL_BY_ID.water, { water: 200 })).toBe(1);
  });
  it('counts finished goals', () => {
    expect(doneCount({ water: 128, bible: true, reading: 19 })).toBe(2);
    expect(isPerfect(perfect)).toBe(true);
    expect(dayProgress(perfect)).toBe(1);
    expect(dayProgress(undefined)).toBe(0);
  });
  it('streak does not break on an unfinished today', () => {
    const t = new Date(2026, 11, 21);
    const days = {
      [dateKey(new Date(2026, 11, 18))]: perfect,
      [dateKey(new Date(2026, 11, 19))]: perfect,
      [dateKey(new Date(2026, 11, 20))]: perfect,
      [dateKey(t)]: { water: 32 },
    };
    expect(perfectStreak(days, t)).toBe(3);
    days[dateKey(t)] = perfect;
    expect(perfectStreak(days, t)).toBe(4);
  });
  it('has eight goals', () => expect(GOALS).toHaveLength(8));
});

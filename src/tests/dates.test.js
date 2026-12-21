import { describe, expect, it } from 'vitest';
import { addDays, dateKey, monthWeeks, parseKey, startOfWeek } from '../lib/dates.js';

describe('dates', () => {
  it('round-trips keys', () => {
    expect(dateKey(parseKey('2026-03-08'))).toBe('2026-03-08');
  });
  it('starts weeks on Sunday', () => {
    expect(dateKey(startOfWeek(new Date(2026, 11, 23)))).toBe('2026-12-20');
  });
  it('splits a month into full weeks covering every day', () => {
    const weeks = monthWeeks(2026, 11); // December 2026
    expect(weeks.every(w => w.length === 7)).toBe(true);
    expect(dateKey(weeks[0][0])).toBe('2026-11-29');
    expect(dateKey(weeks.at(-1)[6])).toBe('2027-01-02');
    expect(weeks).toHaveLength(5);
  });
  it('adds days across months', () => {
    expect(dateKey(addDays(new Date(2026, 0, 31), 1))).toBe('2026-02-01');
  });
});

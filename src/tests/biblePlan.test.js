import { describe, expect, it } from 'vitest';
import { compactRef, planDayIndex, readingsFor } from '../lib/biblePlan.js';
import { BIBLE_PLAN } from '../lib/biblePlanData.js';

const cfg = { start: '2026-12-21', version: 'NIV' };

describe('bible plan', () => {
  it('has 365 days of three readings', () => {
    expect(BIBLE_PLAN).toHaveLength(365);
    expect(BIBLE_PLAN.every(d => d.length === 3)).toBe(true);
  });
  it('starts on day 1 on the start date', () => {
    const r = readingsFor('2026-12-21', cfg);
    expect(r.day).toBe(1);
    expect(r.readings.map(x => x.ref)).toEqual(['Genesis 1, Genesis 2:1-17', 'Matthew 1:1-25', 'Psalm 1:1-6']);
    expect(r.url).toContain('version=NIV');
  });
  it('counts across month and year boundaries', () => {
    expect(readingsFor('2027-01-01', cfg).day).toBe(12);
    expect(readingsFor('2027-03-15', cfg).day).toBe(85); // across DST
  });
  it('has nothing before the start and loops after a year', () => {
    expect(readingsFor('2026-12-20', cfg)).toBeNull();
    expect(planDayIndex('2027-12-21', cfg.start)).toBe(0);
  });
  it('labels proverbs days', () => {
    expect(readingsFor('2026-12-24', cfg).readings[2].label).toBe('Proverbs');
  });
  it('shortens repeated book names', () => {
    expect(compactRef('Genesis 1, Genesis 2:1-17')).toBe('Genesis 1, 2:1-17');
    expect(compactRef('1 John 2:28-29, 1 John 3:1-10')).toBe('1 John 2:28-29, 3:1-10');
  });
});

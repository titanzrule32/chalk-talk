import { describe, expect, it } from 'vitest';
import type { DifficultyTier, Mode2Question } from '../types';
import {
  getMode1ById,
  getMode1Questions,
  getMode2ById,
  getMode2Questions,
} from '../data';

const tiers: DifficultyTier[] = ['rookie', 'pro', 'legend'];
const rank = (t: DifficultyTier) => (t === 'rookie' ? 1 : t === 'pro' ? 2 : 3);

const allMode2 = (): Mode2Question[] => getMode2Questions('legend');

describe('mode 1 data', () => {
  it('filters by tier leagues', () => {
    const rookie = new Set(getMode1Questions('rookie').map((q) => q.league));
    expect([...rookie].sort()).toEqual(['MLB', 'NBA', 'NFL']);
    const pro = new Set(getMode1Questions('pro').map((q) => q.league));
    expect([...pro].sort()).toEqual(['MLB', 'MLS', 'NBA', 'NFL', 'NHL']);
    const legend = new Set(getMode1Questions('legend').map((q) => q.league));
    expect(legend.has('Premier League')).toBe(true);
  });

  it('has no duplicate ids and looks up by id', () => {
    const qs = getMode1Questions('legend');
    expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    const first = qs[0]!;
    expect(getMode1ById(first.id)).toBe(first);
  });
});

describe('mode 2 data', () => {
  it('each tier only contains questions at or below that tier', () => {
    for (const tier of tiers) {
      const qs = getMode2Questions(tier);
      expect(qs.length).toBeGreaterThan(0);
      for (const q of qs) expect(rank(q.tier)).toBeLessThanOrEqual(rank(tier));
    }
  });

  it('rookie only contains rookie leagues', () => {
    const leagues = new Set(getMode2Questions('rookie').map((q) => q.league));
    for (const l of leagues) expect(['NFL', 'NBA', 'MLB']).toContain(l);
  });

  it('higher tiers are supersets of lower tiers', () => {
    const rookie = new Set(getMode2Questions('rookie').map((q) => q.id));
    const pro = new Set(getMode2Questions('pro').map((q) => q.id));
    const legend = new Set(getMode2Questions('legend').map((q) => q.id));
    for (const id of rookie) expect(pro.has(id)).toBe(true);
    for (const id of pro) expect(legend.has(id)).toBe(true);
  });

  it('every correct_answer is one of its options', () => {
    const bad = allMode2().filter((q) => !q.options.includes(q.correct_answer));
    expect(bad.map((q) => q.id)).toEqual([]);
  });

  it('has no duplicate ids across data files', () => {
    const qs = allMode2();
    const seen = new Set<string>();
    const dups: string[] = [];
    for (const q of qs) {
      if (seen.has(q.id)) dups.push(q.id);
      seen.add(q.id);
    }
    expect(dups).toEqual([]);
    expect(getMode2ById(qs[0]!.id)).toBe(qs[0]);
  });

  it('ids do not collide between mode 1 and mode 2', () => {
    const m1 = new Set(getMode1Questions('legend').map((q) => q.id));
    expect(allMode2().filter((q) => m1.has(q.id)).map((q) => q.id)).toEqual([]);
  });
});

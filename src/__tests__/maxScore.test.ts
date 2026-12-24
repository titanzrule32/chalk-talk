import { describe, expect, it } from 'vitest';
import {
  MODE1_MAX_ROUND,
  MODE2_MAX_ROUND,
  MODE2_MAX_ROUND_BASE,
  ROUND_SIZE,
  maxRoundScore,
  roundPercentage,
  scoreMode2,
  streakBonus,
} from '../utils/scoring';

describe('per-mode maximum (defect C)', () => {
  it('mode 1 maximum is MODE1_MAX_ROUND (40)', () => {
    expect(maxRoundScore(1)).toBe(MODE1_MAX_ROUND);
    expect(MODE1_MAX_ROUND).toBe(40);
  });

  it('mode 2 maximum includes the streak bonus (30 + 3 = 33)', () => {
    expect(MODE2_MAX_ROUND).toBe(MODE2_MAX_ROUND_BASE + streakBonus(ROUND_SIZE));
    expect(MODE2_MAX_ROUND).toBe(33);
    expect(maxRoundScore(2)).toBe(33);
  });

  it('a perfect mode 2 round, scored like the game engine, equals the maximum', () => {
    // Mirrors useGameEngine.submitMode2Answer: +1 bonus whenever the streak hits a multiple of 3.
    let score = 0;
    for (let streak = 1; streak <= ROUND_SIZE; streak++) {
      score += scoreMode2(true, false) + (streak % 3 === 0 ? 1 : 0);
    }
    expect(score).toBe(maxRoundScore(2));
  });
});

describe('roundPercentage (defect C)', () => {
  it('never exceeds 100', () => {
    expect(roundPercentage(33, 30)).toBe(100);
    expect(roundPercentage(33, 33)).toBe(100);
  });

  it('rounds normally inside the range', () => {
    expect(roundPercentage(20, 40)).toBe(50);
    expect(roundPercentage(1, 3)).toBe(33);
  });

  it('is 0 for a zero or missing total and never negative', () => {
    expect(roundPercentage(5, 0)).toBe(0);
    expect(roundPercentage(-1, 10)).toBe(0);
  });
});

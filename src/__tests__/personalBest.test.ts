import { describe, expect, it } from 'vitest';
import { isNewPersonalBest } from '../utils/scoring';

describe('isNewPersonalBest (defect D)', () => {
  it('is true only when the score strictly beats the previous high score', () => {
    expect(isNewPersonalBest(25, 20)).toBe(true);
    expect(isNewPersonalBest(1, 0)).toBe(true);
  });

  it('is false on a tie', () => {
    expect(isNewPersonalBest(20, 20)).toBe(false);
  });

  it('is false below the previous high score', () => {
    expect(isNewPersonalBest(15, 20)).toBe(false);
  });

  it('is false for a zero score on a fresh profile', () => {
    expect(isNewPersonalBest(0, 0)).toBe(false);
  });
});

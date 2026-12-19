import { describe, expect, it } from 'vitest';
import {
  scoreMode1City,
  scoreMode1Team,
  scoreMode2,
  streakBonus,
} from '../utils/scoring';

describe('scoreMode1City', () => {
  it('scores 3/2/1 by attempt when correct', () => {
    expect(scoreMode1City(1, true)).toBe(3);
    expect(scoreMode1City(2, true)).toBe(2);
    expect(scoreMode1City(3, true)).toBe(1);
    expect(scoreMode1City(4, true)).toBe(1);
  });

  it('scores 0 when wrong, whatever the attempts', () => {
    expect(scoreMode1City(1, false)).toBe(0);
    expect(scoreMode1City(3, false)).toBe(0);
  });
});

describe('scoreMode1Team', () => {
  it('scores 1 when correct and 0 when wrong', () => {
    expect(scoreMode1Team(true)).toBe(1);
    expect(scoreMode1Team(false)).toBe(0);
  });
});

describe('scoreMode2', () => {
  it('scores 3 when correct, 1 with Half Court, 0 when wrong', () => {
    expect(scoreMode2(true, false)).toBe(3);
    expect(scoreMode2(true, true)).toBe(1);
    expect(scoreMode2(false, false)).toBe(0);
    expect(scoreMode2(false, true)).toBe(0);
  });
});

describe('streakBonus', () => {
  it('awards one point per three consecutive correct', () => {
    expect(streakBonus(0)).toBe(0);
    expect(streakBonus(2)).toBe(0);
    expect(streakBonus(3)).toBe(1);
    expect(streakBonus(5)).toBe(1);
    expect(streakBonus(6)).toBe(2);
    expect(streakBonus(10)).toBe(3);
  });
});

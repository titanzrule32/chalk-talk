export function scoreMode1City(attempts: number, correct: boolean): number {
  if (!correct) return 0;
  if (attempts === 1) return 3;
  if (attempts === 2) return 2;
  return 1;
}

export function scoreMode1Team(correct: boolean): number {
  return correct ? 1 : 0;
}

export function scoreMode2(correct: boolean, usedHalfCourt: boolean): number {
  if (!correct) return 0;
  return usedHalfCourt ? 1 : 3;
}

export function streakBonus(consecutiveCorrect: number): number {
  return Math.floor(consecutiveCorrect / 3);
}

export const MODE1_MAX_PER_QUESTION = 4;
export const MODE2_MAX_PER_QUESTION = 3;
export const ROUND_SIZE = 10;
export const MODE1_MAX_ROUND = MODE1_MAX_PER_QUESTION * ROUND_SIZE;
export const MODE2_MAX_ROUND_BASE = MODE2_MAX_PER_QUESTION * ROUND_SIZE;

// Mode 2 adds a streak bonus point at every third consecutive correct answer,
// so a perfect round is MODE2_MAX_ROUND_BASE + streakBonus(ROUND_SIZE) = 33.
export const MODE2_MAX_ROUND = MODE2_MAX_ROUND_BASE + streakBonus(ROUND_SIZE);

export function maxRoundScore(mode: 1 | 2): number {
  return mode === 1 ? MODE1_MAX_ROUND : MODE2_MAX_ROUND;
}

export function roundPercentage(score: number, total: number): number {
  if (!(total > 0)) return 0;
  return Math.min(100, Math.max(0, Math.round((score / total) * 100)));
}

// A round is a new personal best only if it strictly beats the high score
// that existed before the round was recorded.
export function isNewPersonalBest(score: number, previousHigh: number): boolean {
  return score > previousHigh;
}

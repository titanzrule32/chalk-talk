import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { selectRoundQuestions } from '../hooks/useQuestionCycler';
import { ROUND_SIZE } from '../utils/scoring';

const ids = (n: number) => Array.from({ length: n }, (_, i) => `q${i}`);

beforeEach(() => {
  // Deterministic: with Math.random() === 0.999..., the Fisher-Yates
  // shuffle swaps each element with itself, so order is preserved.
  vi.spyOn(Math, 'random').mockReturnValue(0.9999999);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('selectRoundQuestions', () => {
  it('selects ROUND_SIZE unseen questions and appends them to the seen list', () => {
    const pool = ids(30);
    const seen = ['q0', 'q1'];
    const { selectedIds, newSeenIds } = selectRoundQuestions(pool, seen);
    expect(selectedIds).toHaveLength(ROUND_SIZE);
    for (const id of selectedIds) expect(seen).not.toContain(id);
    expect(selectedIds).toEqual(ids(12).slice(2));
    expect(newSeenIds).toEqual([...seen, ...selectedIds]);
  });

  it('resets when fewer than ROUND_SIZE unseen remain', () => {
    const pool = ids(15);
    const seen = ids(10); // 5 unseen left
    const { selectedIds, newSeenIds } = selectRoundQuestions(pool, seen);
    expect(selectedIds).toEqual(ids(10));
    expect(newSeenIds).toEqual(selectedIds);
  });

  it('returns the whole pool when the pool is smaller than a round', () => {
    const pool = ids(4);
    const { selectedIds, newSeenIds } = selectRoundQuestions(pool, []);
    expect(selectedIds).toEqual(pool);
    expect(newSeenIds).toEqual(pool);
  });
});

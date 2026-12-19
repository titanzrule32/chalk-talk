import { describe, expect, it } from 'vitest';
import {
  chooseBenchSwapReplacement,
  nextSeenIds,
  selectRoundQuestions,
} from '../hooks/useQuestionCycler';
import { ROUND_SIZE } from '../utils/scoring';

const ids = (n: number) => Array.from({ length: n }, (_, i) => `q${i}`);

describe('nextSeenIds (defect A)', () => {
  it('appends newly shown ids when the cycle did not reset', () => {
    expect(nextSeenIds(['a', 'b'], ['c', 'd'], false)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('does not duplicate ids already seen', () => {
    expect(nextSeenIds(['a', 'b'], ['b', 'c'], false)).toEqual(['a', 'b', 'c']);
  });

  it('replaces the seen list with exactly the shown ids after a reset', () => {
    expect(nextSeenIds(['a', 'b', 'c', 'd'], ['c', 'e'], true)).toEqual(['c', 'e']);
  });
});

describe('seen-question cycle over many rounds (defect A)', () => {
  for (const poolSize of [20, 25, 37, 100]) {
    it(`round after a reset shares no question with the reset round (pool ${poolSize})`, () => {
      const pool = ids(poolSize);
      let seen: string[] = [];
      let resets = 0;
      let prevRound: string[] | null = null;
      let prevWasReset = false;
      for (let round = 0; round < 60; round++) {
        const { selectedIds, didReset } = selectRoundQuestions(pool, seen);
        expect(selectedIds).toHaveLength(ROUND_SIZE);
        if (prevWasReset && prevRound) {
          for (const id of selectedIds) expect(prevRound).not.toContain(id);
        }
        if (!didReset) {
          for (const id of selectedIds) expect(seen).not.toContain(id);
        }
        seen = nextSeenIds(seen, selectedIds, didReset);
        if (didReset) {
          resets++;
          expect(seen).toEqual(selectedIds);
        }
        prevRound = selectedIds;
        prevWasReset = didReset;
      }
      expect(resets).toBeGreaterThan(1);
    });
  }
});

describe('Bench Swap (defect B)', () => {
  it('prefers a replacement that is neither in the round nor already seen', () => {
    const pool = ids(30);
    const round = ids(10);
    const seen = ids(29); // q0..q28 seen; only q29 is unseen and not in round
    for (const r of [0, 0.3, 0.6, 0.9999]) {
      expect(chooseBenchSwapReplacement(pool, round, seen, () => r)).toBe('q29');
    }
  });

  it('falls back to any question not in the round when none is unseen', () => {
    const pool = ids(12);
    const round = ids(10);
    const seen = ids(12);
    for (const r of [0, 0.9999]) {
      const pick = chooseBenchSwapReplacement(pool, round, seen, () => r);
      expect(['q10', 'q11']).toContain(pick);
    }
  });

  it('returns undefined when every question is already in the round', () => {
    expect(chooseBenchSwapReplacement(ids(10), ids(10), [], () => 0)).toBeUndefined();
  });

  it('records the replacement as seen and not the swapped-out question', () => {
    const pool = ids(40);
    const { selectedIds, didReset } = selectRoundQuestions(pool, []);
    const swappedOut = selectedIds[3]!;
    const replacement = chooseBenchSwapReplacement(pool, selectedIds, [])!;
    const shown = [...selectedIds];
    shown[3] = replacement;
    const seen = nextSeenIds([], shown, didReset);
    expect(seen).toContain(replacement);
    expect(seen).not.toContain(swappedOut);
  });
});

import { describe, expect, it } from 'vitest';
import {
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

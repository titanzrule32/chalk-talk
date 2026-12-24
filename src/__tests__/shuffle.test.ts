import { afterEach, describe, expect, it, vi } from 'vitest';
import { pickRandom, shuffle } from '../utils/shuffle';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('shuffle', () => {
  it('returns a permutation of the input', () => {
    const input = Array.from({ length: 50 }, (_, i) => i);
    const out = shuffle(input);
    expect(out).toHaveLength(input.length);
    expect([...out].sort((a, b) => a - b)).toEqual(input);
  });

  it('does not mutate its input', () => {
    const input = ['a', 'b', 'c', 'd', 'e'];
    const copy = [...input];
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const out = shuffle(input);
    expect(input).toEqual(copy);
    expect(out).not.toBe(input);
  });

  it('handles empty and single-element arrays', () => {
    expect(shuffle([])).toEqual([]);
    expect(shuffle([7])).toEqual([7]);
  });
});

describe('pickRandom', () => {
  it('returns count distinct elements from the input', () => {
    const input = Array.from({ length: 20 }, (_, i) => `q${i}`);
    const out = pickRandom(input, 5);
    expect(out).toHaveLength(5);
    expect(new Set(out).size).toBe(5);
    for (const x of out) expect(input).toContain(x);
  });

  it('returns the whole array (permuted) when count exceeds length', () => {
    const out = pickRandom([1, 2, 3], 10);
    expect([...out].sort()).toEqual([1, 2, 3]);
  });
});

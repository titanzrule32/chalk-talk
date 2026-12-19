import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlayerProfile } from '../types';
import {
  getActivePlayerId,
  getMuted,
  getPlayers,
  savePlayer,
  savePlayers,
  setActivePlayerId,
  setMuted,
} from '../utils/storage';

const PLAYERS_KEY = 'chalk-talk-players';

class MemoryStorage {
  data = new Map<string, string>();
  throwOnSet = false;
  throwOnGet = false;
  getItem(key: string): string | null {
    if (this.throwOnGet) throw new Error('SecurityError');
    return this.data.has(key) ? this.data.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    if (this.throwOnSet) throw new Error('QuotaExceededError');
    this.data.set(key, String(value));
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
}

let store: MemoryStorage;

beforeEach(() => {
  store = new MemoryStorage();
  vi.stubGlobal('localStorage', store);
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const player = (id: string): PlayerProfile => ({
  id,
  name: `Kid ${id}`,
  tier: 'rookie',
  createdAt: '2026-01-01T00:00:00.000Z',
  mode1SeenIds: [],
  mode2SeenIds: [],
  highScores: { mode1: 0, mode2: 0 },
  currentStreak: 0,
  longestStreak: 0,
  totalGames: 0,
  roundHistory: [],
});

describe('getPlayers (defect E)', () => {
  it('returns [] when nothing is stored', () => {
    expect(getPlayers()).toEqual([]);
  });

  for (const raw of ['null', '{}', 'garbage', '42', '"text"', 'true']) {
    it(`returns [] for stored value ${raw} and leaves it in place`, () => {
      store.data.set(PLAYERS_KEY, raw);
      const players = getPlayers();
      expect(players).toEqual([]);
      expect(() => players.find((p) => p.id === 'x')).not.toThrow();
      expect(store.data.get(PLAYERS_KEY)).toBe(raw);
    });
  }

  it('drops array entries that are not player objects but keeps valid ones', () => {
    store.data.set(PLAYERS_KEY, JSON.stringify([null, 5, { name: 'no id' }, player('a')]));
    expect(getPlayers()).toEqual([player('a')]);
  });

  it('loads existing saved profiles unchanged', () => {
    const saved = [player('a'), player('b')];
    store.data.set(PLAYERS_KEY, JSON.stringify(saved));
    expect(getPlayers()).toEqual(saved);
  });

  it('returns [] when reading localStorage throws', () => {
    store.throwOnGet = true;
    expect(getPlayers()).toEqual([]);
  });
});

describe('storage writes (defect E)', () => {
  it('savePlayers does not throw when setItem throws', () => {
    store.throwOnSet = true;
    expect(() => savePlayers([player('a')])).not.toThrow();
  });

  it('savePlayer does not throw when setItem throws', () => {
    store.throwOnSet = true;
    expect(() => savePlayer(player('a'))).not.toThrow();
  });

  it('setActivePlayerId does not throw when setItem throws', () => {
    store.throwOnSet = true;
    expect(() => setActivePlayerId('a')).not.toThrow();
  });

  it('getActivePlayerId returns null when reading throws', () => {
    store.throwOnGet = true;
    expect(getActivePlayerId()).toBeNull();
  });

  it('savePlayers still writes when storage works', () => {
    savePlayers([player('a')]);
    expect(JSON.parse(store.data.get(PLAYERS_KEY)!)).toEqual([player('a')]);
  });
});

describe('mute flag (defect E)', () => {
  it('reads and writes the flag', () => {
    expect(getMuted()).toBe(false);
    setMuted(true);
    expect(store.data.get('chalk-talk-muted')).toBe('true');
    expect(getMuted()).toBe(true);
    setMuted(false);
    expect(getMuted()).toBe(false);
  });

  it('does not throw when storage throws', () => {
    store.throwOnSet = true;
    store.throwOnGet = true;
    expect(() => setMuted(true)).not.toThrow();
    expect(getMuted()).toBe(false);
  });
});

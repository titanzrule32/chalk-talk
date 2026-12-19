import type { PlayerProfile } from '../types';

const PLAYERS_KEY = 'chalk-talk-players';
const ACTIVE_KEY = 'chalk-talk-active-player';
export const MUTE_KEY = 'chalk-talk-muted';

// localStorage can throw (private mode, quota, disabled storage). Reads fall
// back to a default; failed writes are logged and never thrown into React.
function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`chalk-talk: could not save ${key}`, err);
  }
}

function isPlayerLike(value: unknown): value is PlayerProfile {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { id?: unknown }).id === 'string'
  );
}

// Returns [] for anything that is not an array. A corrupt stored value is left
// in place, never deleted or overwritten here.
export function getPlayers(): PlayerProfile[] {
  const raw = readItem(PLAYERS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isPlayerLike) : [];
  } catch {
    return [];
  }
}

export function savePlayers(players: PlayerProfile[]): void {
  writeItem(PLAYERS_KEY, JSON.stringify(players));
}

export function savePlayer(player: PlayerProfile): void {
  const players = getPlayers();
  const index = players.findIndex((p) => p.id === player.id);
  if (index >= 0) {
    players[index] = player;
  } else {
    players.push(player);
  }
  savePlayers(players);
}

export function deletePlayer(id: string): void {
  const players = getPlayers().filter((p) => p.id !== id);
  savePlayers(players);
  if (getActivePlayerId() === id) {
    clearActivePlayerId();
  }
}

export function getActivePlayerId(): string | null {
  return readItem(ACTIVE_KEY);
}

export function setActivePlayerId(id: string): void {
  writeItem(ACTIVE_KEY, id);
}

export function clearActivePlayerId(): void {
  try {
    localStorage.removeItem(ACTIVE_KEY);
  } catch (err) {
    console.warn(`chalk-talk: could not clear ${ACTIVE_KEY}`, err);
  }
}

export function getMuted(): boolean {
  return readItem(MUTE_KEY) === 'true';
}

export function setMuted(muted: boolean): void {
  writeItem(MUTE_KEY, String(muted));
}

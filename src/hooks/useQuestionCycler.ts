import { shuffle } from '../utils/shuffle';
import { ROUND_SIZE } from '../utils/scoring';

export interface CyclerResult {
  selectedIds: string[];
  newSeenIds: string[];
  didReset: boolean;
}

export function selectRoundQuestions(
  allIds: string[],
  seenIds: string[],
): CyclerResult {
  let unseenIds = allIds.filter((id) => !seenIds.includes(id));

  // If not enough unseen questions, reset the cycle
  let resetSeenIds = false;
  if (unseenIds.length < ROUND_SIZE) {
    resetSeenIds = true;
    unseenIds = [...allIds];
  }

  const shuffled = shuffle(unseenIds);
  const selectedIds = shuffled.slice(0, Math.min(ROUND_SIZE, shuffled.length));

  const newSeenIds = resetSeenIds ? [...selectedIds] : [...seenIds, ...selectedIds];

  return { selectedIds, newSeenIds, didReset: resetSeenIds };
}

// The seen list to store after a round. `shownIds` are the questions actually
// shown (after any Bench Swap). When the round started a new cycle, the stored
// list becomes exactly the questions shown in that round.
export function nextSeenIds(
  previousSeen: string[],
  shownIds: string[],
  didReset: boolean,
): string[] {
  if (didReset) return [...new Set(shownIds)];
  return [...previousSeen, ...shownIds.filter((id) => !previousSeen.includes(id))];
}

// Bench Swap replacement: prefer a question that is neither in the current
// round nor already seen; otherwise any question not in the current round.
export function chooseBenchSwapReplacement(
  poolIds: string[],
  roundIds: string[],
  seenIds: string[],
  random: () => number = Math.random,
): string | undefined {
  const notInRound = poolIds.filter((id) => !roundIds.includes(id));
  const unseen = notInRound.filter((id) => !seenIds.includes(id));
  const available = unseen.length > 0 ? unseen : notInRound;
  if (available.length === 0) return undefined;
  return available[Math.floor(random() * available.length)];
}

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

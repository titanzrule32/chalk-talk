import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { GameMode } from '../../types';
import { usePlayer } from '../../context/PlayerContext';
import { getMode1Questions, getMode2Questions } from '../../data';
import { selectRoundQuestions } from '../../hooks/useQuestionCycler';
import { useGameEngine } from '../../hooks/useGameEngine';
import { Mode1Round } from './Mode1Round';
import { Mode2Round } from './Mode2Round';
import { isNewPersonalBest, maxRoundScore } from '../../utils/scoring';
import { useAppSounds } from '../../hooks/useAppSounds';

interface GameScreenProps {
  mode: GameMode;
}

export function GameScreen({ mode }: GameScreenProps) {
  const navigate = useNavigate();
  const { activePlayer, updateAfterRound } = usePlayer();
  const engine = useGameEngine();
  const { playWhistle, playFanfare } = useAppSounds();
  const [initialized, setInitialized] = useState(false);
  const [didReset, setDidReset] = useState(false);
  const completedRef = useRef(false);

  // Initialize the round
  useEffect(() => {
    if (!activePlayer || initialized) return;

    const seenIds = mode === 1 ? activePlayer.mode1SeenIds : activePlayer.mode2SeenIds;
    const pool =
      mode === 1
        ? getMode1Questions(activePlayer.tier).map((q) => q.id)
        : getMode2Questions(activePlayer.tier).map((q) => q.id);

    if (pool.length === 0) {
      navigate('/play');
      return;
    }

    const { selectedIds, didReset: cycleReset } = selectRoundQuestions(
      pool,
      seenIds,
    );
    setDidReset(cycleReset);
    engine.startRound(mode, selectedIds);
    setInitialized(true);
    completedRef.current = false;
    playWhistle();
  }, [activePlayer, mode, initialized, navigate, engine]);

  // Handle round completion
  useEffect(() => {
    const gs = engine.gameState;
    if (!gs?.roundComplete || !activePlayer || completedRef.current) return;

    // Prevent double-firing (React StrictMode)
    completedRef.current = true;
    playFanfare();

    const correct = gs.answers.filter((a) => a.correct).length;
    // Decide against the high score as it was before this round is recorded.
    const newBest = isNewPersonalBest(
      gs.score,
      mode === 1 ? activePlayer.highScores.mode1 : activePlayer.highScores.mode2,
    );
    // gs.questionIds are the questions actually shown, including any Bench Swap replacement.
    updateAfterRound(mode, gs.score, maxRoundScore(mode), correct, gs.questionIds, didReset, gs.streak);

    const params = new URLSearchParams({
      mode: String(mode),
      score: String(gs.score),
      total: String(maxRoundScore(mode)),
      correct: String(correct),
      streak: String(gs.streak),
    });
    navigate(`/results?${params.toString()}`, { state: { newBest } });
  }, [engine.gameState?.roundComplete]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!engine.gameState || !initialized) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-lg text-chalk-muted">Loading...</p>
      </div>
    );
  }

  const gs = engine.gameState;

  if (mode === 1) {
    return (
      <Mode1Round
        questionIds={gs.questionIds}
        questionIndex={gs.questionIndex}
        score={gs.score}
        streak={gs.streak}
        onQuestionComplete={engine.completeMode1Question}
        onNextQuestion={engine.nextQuestion}
      />
    );
  }

  return (
    <Mode2Round
      questionIds={gs.questionIds}
      questionIndex={gs.questionIndex}
      score={gs.score}
      streak={gs.streak}
      lifelinesUsed={gs.lifelinesUsed}
      onAnswer={engine.submitMode2Answer}
      onNextQuestion={engine.nextQuestion}
      onHalfCourt={engine.useHalfCourt}
      onBenchSwap={engine.useBenchSwap}
      usedHalfCourtOnCurrent={gs.usedHalfCourtOnCurrent}
    />
  );
}

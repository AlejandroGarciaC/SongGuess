import { useState, useCallback } from 'react';
import SetupScreen from './components/SetupScreen';
import GameScreen from './components/GameScreen';
import Scoreboard from './components/Scoreboard';
import { searchSongs, shuffle } from './api/itunes';
import { useGame } from './game/useGame';

export default function App() {
  const { state, startGame, submitGuess, nextTurn, resetGame } = useGame();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleStart = useCallback(
    async (players, genres, rounds, difficulty) => {
      setLoading(true);
      setError(null);
      try {
        const allSongs = [];
        for (const genre of genres) {
          const songs = await searchSongs(genre, 50);
          allSongs.push(...songs);
        }

        const seen = new Set();
        const unique = allSongs.filter((s) => {
          if (seen.has(s.id)) return false;
          seen.add(s.id);
          return true;
        });

        if (unique.length === 0) {
          throw new Error(
            'No se encontraron canciones. Prueba con otro género.'
          );
        }

        const needed = players.length * rounds;
        let pool = unique.filter(
          (s) => Math.abs(s.difficulty - difficulty) <= 1
        );
        if (pool.length < needed) pool = unique;

        const shuffled = shuffle(pool);
        const adjustedRounds = Math.max(
          1,
          Math.min(rounds, Math.floor(shuffled.length / players.length))
        );
        startGame(players, shuffled, adjustedRounds);
      } catch (err) {
        setError(err.message || 'Error al cargar canciones');
      } finally {
        setLoading(false);
      }
    },
    [startGame]
  );

  const handleReset = useCallback(() => {
    setError(null);
    resetGame();
  }, [resetGame]);

  return (
    <div className="app">
      {state.phase === 'setup' && (
        <SetupScreen
          onStart={handleStart}
          loading={loading}
          error={error}
        />
      )}
      {(state.phase === 'playing' || state.phase === 'roundEnd') && (
        <GameScreen
          state={state}
          onSubmitGuess={submitGuess}
          onNextTurn={nextTurn}
        />
      )}
      {state.phase === 'gameEnd' && (
        <Scoreboard players={state.players} onReset={handleReset} />
      )}
    </div>
  );
}
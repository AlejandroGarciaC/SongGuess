import { useState, useCallback } from 'react';
import { shuffle } from '../api/itunes';

const initialState = {
  phase: 'setup', // 'setup' | 'playing' | 'roundEnd' | 'gameEnd'
  players: [],
  currentPlayerIndex: 0,
  currentRound: 0,
  totalRounds: 10,
  currentSong: null,
  currentOptions: [],
  roundResult: null,
  songsPool: [],
  usedSongIds: [],
};

function buildOptions(currentSong, songsPool) {
  const others = songsPool
    .filter((s) => s.id !== currentSong.id)
    .map((s) => ({ id: s.id, title: s.title, artist: s.artist }));

  const uniqueOthers = [];
  const seenTitles = new Set([currentSong.title.toLowerCase()]);

  for (const opt of shuffle(others)) {
    const key = opt.title.toLowerCase();
    if (!seenTitles.has(key)) {
      seenTitles.add(key);
      uniqueOthers.push(opt);
      if (uniqueOthers.length === 3) break;
    }
  }

  const options = [
    { id: currentSong.id, title: currentSong.title, artist: currentSong.artist },
    ...uniqueOthers,
  ];

  return shuffle(options);
}

export function useGame() {
  const [state, setState] = useState(initialState);

  const startGame = useCallback((players, songsPool, totalRounds) => {
    const firstSong = songsPool[0];
    setState({
      ...initialState,
      phase: 'playing',
      players: players.map((name, i) => ({ id: i, name, score: 0 })),
      currentPlayerIndex: 0,
      currentRound: 1,
      totalRounds,
      songsPool,
      currentSong: firstSong,
      currentOptions: buildOptions(firstSong, songsPool),
      usedSongIds: [firstSong.id],
    });
  }, []);

  const submitGuess = useCallback((selectedId) => {
    setState((s) => {
      if (!s.currentSong || s.phase !== 'playing') return s;

      const isCorrect =
        String(selectedId) === String(s.currentSong.id);
      const scoreEarned = isCorrect ? 10 : 0;

      return {
        ...s,
        phase: 'roundEnd',
        roundResult: {
          verdict: isCorrect ? 'correct' : 'wrong',
          guessedId: selectedId,
          scoreEarned,
        },
        players: s.players.map((p, i) =>
          i === s.currentPlayerIndex
            ? { ...p, score: p.score + scoreEarned }
            : p
        ),
      };
    });
  }, []);

  const nextTurn = useCallback(() => {
    setState((s) => {
      const nextPlayer = (s.currentPlayerIndex + 1) % s.players.length;
      const roundOver = nextPlayer === 0;
      const nextRound = roundOver ? s.currentRound + 1 : s.currentRound;

      if (nextRound > s.totalRounds) {
        return { ...s, phase: 'gameEnd', roundResult: null };
      }

      const remaining = s.songsPool.filter(
        (song) => !s.usedSongIds.includes(song.id)
      );
      if (remaining.length === 0) {
        return { ...s, phase: 'gameEnd', roundResult: null };
      }

      const nextSong = remaining[0];
      return {
        ...s,
        phase: 'playing',
        currentPlayerIndex: nextPlayer,
        currentRound: nextRound,
        currentSong: nextSong,
        currentOptions: buildOptions(nextSong, s.songsPool),
        roundResult: null,
        usedSongIds: [...s.usedSongIds, nextSong.id],
      };
    });
  }, []);

  const resetGame = useCallback(() => {
    setState(initialState);
  }, []);

  return { state, startGame, submitGuess, nextTurn, resetGame };
}
import { useState } from 'react';

const GENRES = [
  { label: 'Rock', query: 'rock' },
  { label: 'Pop', query: 'pop' },
  { label: 'Latin', query: 'latin' },
  { label: 'Reggaeton', query: 'reggaeton' },
  { label: 'Hip Hop', query: 'hip hop' },
  { label: 'Electrónica', query: 'electronic' },
  { label: 'Salsa', query: 'salsa' },
  { label: 'Bachata', query: 'bachata' },
  { label: 'Metal', query: 'metal' },
  { label: 'Jazz', query: 'jazz' },
];

const DIFFICULTY_LABELS = [
  'Muy fácil',
  'Fácil',
  'Normal',
  'Difícil',
  'Muy difícil',
];

export default function SetupScreen({ onStart, loading, error }) {
  const [players, setPlayers] = useState(['Jugador 1', 'Jugador 2']);
  const [selectedGenres, setSelectedGenres] = useState(['rock', 'pop']);
  const [rounds, setRounds] = useState(5);
  const [difficulty, setDifficulty] = useState(3);

  const addPlayer = () =>
    setPlayers([...players, `Jugador ${players.length + 1}`]);
  const removePlayer = (i) => {
    if (players.length > 1)
      setPlayers(players.filter((_, idx) => idx !== i));
  };
  const updatePlayer = (i, val) =>
    setPlayers(players.map((p, idx) => (idx === i ? val : p)));

  const toggleGenre = (query) => {
    setSelectedGenres((prev) =>
      prev.includes(query)
        ? prev.filter((g) => g !== query)
        : prev.length < 3
        ? [...prev, query]
        : prev
    );
  };

  const canStart =
    players.length > 0 &&
    selectedGenres.length > 0 &&
    selectedGenres.length <= 3 &&
    rounds > 0 &&
    !loading;

  return (
    <div className="screen setup-screen">
      <h1>🎵 Adivina la Canción</h1>

      <section>
        <h2>Jugadores</h2>
        {players.map((p, i) => (
          <div key={i} className="player-input">
            <input
              value={p}
              onChange={(e) => updatePlayer(i, e.target.value)}
              placeholder={`Jugador ${i + 1}`}
            />
            {players.length > 1 && (
              <button onClick={() => removePlayer(i)} className="remove-btn">
                ✕
              </button>
            )}
          </div>
        ))}
        <button onClick={addPlayer}>+ Añadir jugador</button>
      </section>

      <section>
        <h2>Géneros (máximo 3)</h2>
        <div className="genre-grid">
          {GENRES.map((g) => (
            <button
              key={g.query}
              onClick={() => toggleGenre(g.query)}
              className={
                selectedGenres.includes(g.query) ? 'genre active' : 'genre'
              }
            >
              {g.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Dificultad: {DIFFICULTY_LABELS[difficulty - 1]}</h2>
        <input
          type="range"
          min="1"
          max="5"
          value={difficulty}
          onChange={(e) => setDifficulty(Number(e.target.value))}
          className="slider"
        />
      </section>

      <section>
        <h2>Rondas por jugador</h2>
        <input
          type="number"
          min="1"
          max="20"
          value={rounds}
          onChange={(e) => setRounds(Math.max(1, Number(e.target.value)))}
        />
      </section>

      {error && <p className="error">{error}</p>}

      <button
        className="start-btn"
        disabled={!canStart}
        onClick={() =>
          onStart(
            players.map((p) => p.trim() || 'Jugador'),
            selectedGenres,
            rounds,
            difficulty
          )
        }
      >
        {loading ? 'Cargando canciones...' : 'Empezar partida'}
      </button>
    </div>
  );
}
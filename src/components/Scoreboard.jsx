export default function Scoreboard({ players, onReset }) {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  return (
    <div className="screen scoreboard">
      <h1>🏆 Resultados</h1>
      <ol className="final-scores">
        {sorted.map((p, i) => (
          <li key={p.id}>
            <span className="position">#{i + 1}</span>
            <span className="name">{p.name}</span>
            <span className="score">{p.score} pts</span>
          </li>
        ))}
      </ol>
      <button onClick={onReset} className="start-btn">
        Jugar otra vez
      </button>
    </div>
  );
}
import SongPlayer from './SongPlayer';

export default function GameScreen({ state, onSubmitGuess, onNextTurn }) {
  const currentPlayer = state.players[state.currentPlayerIndex];
  const isRoundEnd = state.phase === 'roundEnd';

  return (
    <div className="screen game-screen">
      <div className="header">
        <span>
          Ronda {state.currentRound} / {state.totalRounds}
        </span>
        <span>
          Turno de <strong>{currentPlayer.name}</strong>
        </span>
      </div>

      <SongPlayer song={state.currentSong} />

      <div className="options-grid">
        {state.currentOptions.map((opt) => {
          const isSelected = state.roundResult?.guessedId === opt.id;
          const isCorrectOption = opt.id === state.currentSong.id;

          let btnClass = 'option-btn';
          if (isRoundEnd) {
            if (isCorrectOption) btnClass += ' correct';
            else if (isSelected) btnClass += ' wrong';
          }

          return (
            <button
              key={opt.id}
              className={btnClass}
              disabled={isRoundEnd}
              onClick={() => onSubmitGuess(opt.id)}
            >
              <span className="opt-title">{opt.title}</span>
            </button>
          );
        })}
      </div>

      {isRoundEnd && (
        <div className={`result ${state.roundResult.verdict}`}>
          {state.roundResult.verdict === 'correct' ? (
            <p>✅ ¡Correcto! +{state.roundResult.scoreEarned} pts</p>
          ) : (
            <p>
              ❌ Incorrecto. Era:{' '}
              <strong>
                {state.currentSong.title} — {state.currentSong.artist}
              </strong>
            </p>
          )}
          <button onClick={onNextTurn} className="next-btn">
            Siguiente →
          </button>
        </div>
      )}

      <div className="scoreboard-mini">
        {state.players.map((p) => (
          <div
            key={p.id}
            className={
              p.id === currentPlayer.id
                ? 'player-row active'
                : 'player-row'
            }
          >
            <span>{p.name}</span>
            <span>{p.score} pts</span>
          </div>
        ))}
      </div>
    </div>
  );
}
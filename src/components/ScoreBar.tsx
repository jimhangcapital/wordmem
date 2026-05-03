interface Props {
  level: number
  moves: number
  timer: number
  score: number
  combo: number
  onRestart: () => void
  onNextLevel: () => void
  canNextLevel: boolean
  soundOn: boolean
  onToggleSound: () => void
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function ScoreBar({ level, moves, timer, score, combo, onRestart, onNextLevel, canNextLevel, soundOn, onToggleSound }: Props) {
  return (
    <div className="score-bar">
      <div className="score-bar-left">
        <span className="score-item level-badge">Level {level + 1}</span>
        <span className="score-item">⏱ {formatTime(timer)}</span>
        <span className="score-item">👆 {moves}</span>
        <span className="score-item">⭐ {score}</span>
        {combo >= 2 && <span className="score-item combo-badge">🔥 x{combo}</span>}
      </div>
      <div className="score-bar-right">
        <button className="btn-icon" onClick={onToggleSound} title={soundOn ? 'Mute' : 'Unmute'}>
          {soundOn ? '🔊' : '🔇'}
        </button>
        <button className="btn-secondary" onClick={onRestart}>Restart</button>
        {canNextLevel && level < 4 && (
          <button className="btn-primary" onClick={onNextLevel}>Next Level →</button>
        )}
      </div>
    </div>
  )
}

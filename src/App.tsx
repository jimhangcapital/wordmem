import { useState, useEffect, useCallback, useRef } from 'react'
import GameBoard from './components/GameBoard'
import ScoreBar from './components/ScoreBar'
import WordHintPanel from './components/WordHintPanel'
import { type Word } from './data/words'

type GameMode = 'learn' | 'challenge'

interface StorageData {
  highScore: number
  maxLevel: number
}

function loadStorage(): StorageData {
  try {
    const raw = localStorage.getItem('word-memory-quest')
    if (raw) return JSON.parse(raw)
  } catch {}
  return { highScore: 0, maxLevel: 0 }
}

function saveStorage(data: StorageData) {
  try {
    localStorage.setItem('word-memory-quest', JSON.stringify(data))
  } catch {}
}

export default function App() {
  const [level, setLevel] = useState(0)
  const [gameMode, setGameMode] = useState<GameMode>('learn')
  const [moves, setMoves] = useState(0)
  const [timer, setTimer] = useState(0)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [lastMatchedWord, setLastMatchedWord] = useState<Word | null>(null)
  const [completed, setCompleted] = useState(false)
  const [learnedWords, setLearnedWords] = useState<Word[]>([])
  const [soundOn, setSoundOn] = useState(true)
  const [showStart, setShowStart] = useState(true)
  const [boardKey, setBoardKey] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const storage = loadStorage()

  useEffect(() => {
    if (!showStart && !completed) {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [showStart, completed])

  const handleMatch = useCallback((word: Word) => {
    setLastMatchedWord(word)
    setLearnedWords(prev => {
      if (prev.find(w => w.english === word.english)) return prev
      return [...prev, word]
    })
  }, [])

  const handleMismatch = useCallback(() => {}, [])

  const handleLevelComplete = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    setCompleted(true)
    const newStorage = loadStorage()
    if (score > newStorage.highScore) newStorage.highScore = score
    if (level + 1 > newStorage.maxLevel) newStorage.maxLevel = level + 1
    saveStorage(newStorage)
  }, [score, level])

  const handleRestart = () => {
    setMoves(0)
    setTimer(0)
    setScore(0)
    setCombo(0)
    setLastMatchedWord(null)
    setCompleted(false)
    setLearnedWords([])
    setBoardKey(k => k + 1)
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000)
  }

  const handleNextLevel = () => {
    if (level >= 4) return
    setLevel(l => l + 1)
    setMoves(0)
    setTimer(0)
    setScore(0)
    setCombo(0)
    setLastMatchedWord(null)
    setCompleted(false)
    setLearnedWords([])
    setBoardKey(k => k + 1)
  }

  const startGame = (mode: GameMode) => {
    setGameMode(mode)
    setShowStart(false)
    setLevel(0)
    handleRestart()
  }

  if (showStart) {
    return (
      <div className="app-container">
        <div className="start-screen">
          <div className="start-logo">⭐</div>
          <h1 className="start-title">Word Memory Quest</h1>
          <p className="start-subtitle">Learn English words through fun memory games!</p>
          <p className="start-best">Best Score: {storage.highScore} | Highest Level: {storage.maxLevel + 1}</p>
          <div className="start-buttons">
            <button className="btn-start learn-btn" onClick={() => startGame('learn')}>
              <span className="btn-emoji">📖</span>
              <span>Learn Mode</span>
              <span className="btn-desc">See words, images & meanings</span>
            </button>
            <button className="btn-start challenge-btn" onClick={() => startGame('challenge')}>
              <span className="btn-emoji">🏆</span>
              <span>Challenge Mode</span>
              <span className="btn-desc">Match words with images</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title" onClick={() => setShowStart(true)}>
          ⭐ Word Memory Quest
        </h1>
        <div className="mode-toggle">
          <button
            className={`mode-btn ${gameMode === 'learn' ? 'active' : ''}`}
            onClick={() => setGameMode('learn')}
          >
            📖 Learn
          </button>
          <button
            className={`mode-btn ${gameMode === 'challenge' ? 'active' : ''}`}
            onClick={() => setGameMode('challenge')}
          >
            🏆 Challenge
          </button>
        </div>
      </header>

      <ScoreBar
        level={level}
        moves={moves}
        timer={timer}
        score={score}
        combo={combo}
        onRestart={handleRestart}
        onNextLevel={handleNextLevel}
        canNextLevel={completed}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn(s => !s)}
      />

      <GameBoard
        key={boardKey}
        level={level}
        gameMode={gameMode}
        onMatch={handleMatch}
        onMismatch={handleMismatch}
        onLevelComplete={handleLevelComplete}
        onMovesChange={setMoves}
        onScoreChange={setScore}
        onComboChange={setCombo}
      />

      <WordHintPanel word={lastMatchedWord} soundOn={soundOn} />

      {completed && (
        <div className="modal-overlay">
          <div className="modal-content modal-appear">
            <div className="modal-stars">🌟✨🌟</div>
            <h2 className="modal-title">Level {level + 1} Complete!</h2>
            <div className="modal-stats">
              <div className="stat-item">
                <span className="stat-label">Time</span>
                <span className="stat-value">{Math.floor(timer / 60)}:{(timer % 60).toString().padStart(2, '0')}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Moves</span>
                <span className="stat-value">{moves}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Score</span>
                <span className="stat-value">{score}</span>
              </div>
            </div>
            <div className="modal-words">
              <h3>Words you learned:</h3>
              <div className="modal-word-list">
                {learnedWords.map(w => (
                  <span key={w.english} className="modal-word-chip">
                    {w.emoji} {w.english}
                  </span>
                ))}
              </div>
            </div>
            <p className="modal-encourage">
              Great job! You are building your English superpower! 💪
            </p>
            <div className="modal-buttons">
              <button className="btn-secondary" onClick={handleRestart}>Play Again</button>
              {level < 4 && (
                <button className="btn-primary" onClick={handleNextLevel}>Next Level →</button>
              )}
              {level >= 4 && (
                <button className="btn-primary" onClick={() => { setLevel(0); handleRestart(); }}>
                  Back to Level 1
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

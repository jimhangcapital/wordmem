import { useEffect, useRef, useState, useCallback } from 'react'
import MemoryCard, { type CardData } from './MemoryCard'
import { type Word, type LevelConfig, getWordsForLevel, shuffle } from '../data/words'

interface Props {
  level: number
  gameMode: 'learn' | 'challenge'
  onMatch: (word: Word) => void
  onMismatch: () => void
  onLevelComplete: () => void
  onMovesChange: (moves: number) => void
  onScoreChange: (score: number) => void
  onComboChange: (combo: number) => void
}

function buildCards(levelIndex: number, gameMode: 'learn' | 'challenge'): CardData[] {
  const configs: LevelConfig[] = [
    { rows: 4, cols: 4, pairs: 8, stageRange: [0, 0] as [number, number], displayMode: 'full', label: 'Level 1' },
    { rows: 4, cols: 5, pairs: 10, stageRange: [0, 1] as [number, number], displayMode: 'full', label: 'Level 2' },
    { rows: 5, cols: 6, pairs: 15, stageRange: [0, 2] as [number, number], displayMode: 'compact', label: 'Level 3' },
    { rows: 6, cols: 6, pairs: 18, stageRange: [0, 2] as [number, number], displayMode: 'image-only', label: 'Level 4' },
    { rows: 6, cols: 8, pairs: 24, stageRange: [0, 2] as [number, number], displayMode: 'mixed', label: 'Level 5' },
  ]
  const config = configs[levelIndex]

  const pool = getWordsForLevel(levelIndex)
  const shuffled = shuffle(pool)
  const selected = shuffled.slice(0, config.pairs)

  let cards: CardData[] = []
  let id = 0

  if (config.displayMode === 'mixed' || gameMode === 'challenge') {
    selected.forEach((word, i) => {
      cards.push({ id: id++, pairId: i, word, variant: 'en', flipped: false, matched: false })
      cards.push({ id: id++, pairId: i, word, variant: 'zh-img', flipped: false, matched: false })
    })
  } else {
    selected.forEach((word, i) => {
      cards.push({ id: id++, pairId: i, word, variant: 'same', flipped: false, matched: false })
      cards.push({ id: id++, pairId: i, word, variant: 'same', flipped: false, matched: false })
    })
  }

  return shuffle(cards)
}

const LEVEL_CONFIGS: LevelConfig[] = [
  { rows: 4, cols: 4, pairs: 8, stageRange: [0, 0], displayMode: 'full', label: 'Level 1' },
  { rows: 4, cols: 5, pairs: 10, stageRange: [0, 1], displayMode: 'full', label: 'Level 2' },
  { rows: 5, cols: 6, pairs: 15, stageRange: [0, 2], displayMode: 'compact', label: 'Level 3' },
  { rows: 6, cols: 6, pairs: 18, stageRange: [0, 2], displayMode: 'image-only', label: 'Level 4' },
  { rows: 6, cols: 8, pairs: 24, stageRange: [0, 2], displayMode: 'mixed', label: 'Level 5' },
]

export default function GameBoard({ level, gameMode, onMatch, onMismatch, onLevelComplete, onMovesChange, onScoreChange, onComboChange }: Props) {
  const [cards, setCards] = useState<CardData[]>(() => buildCards(level, gameMode))
  const [flippedIds, setFlippedIds] = useState<number[]>([])
  const [disabled, setDisabled] = useState(false)
  const [matchReveal, setMatchReveal] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [combo, setCombo] = useState(0)
  const [moves, setMoves] = useState(0)
  const [score, setScore] = useState(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const config = LEVEL_CONFIGS[Math.min(level, LEVEL_CONFIGS.length - 1)]

  const resetBoard = useCallback(() => {
    const newCards = buildCards(level, gameMode)
    setCards(newCards)
    setFlippedIds([])
    setDisabled(false)
    setMatchReveal(false)
    setCompleted(false)
    setCombo(0)
    setMoves(0)
    setScore(0)
    onMovesChange(0)
    onScoreChange(0)
    onComboChange(0)
  }, [level, gameMode, onMovesChange, onScoreChange, onComboChange])

  useEffect(() => {
    resetBoard()
  }, [level, gameMode, resetBoard])

  useEffect(() => {
    if (cards.length > 0 && cards.every(c => c.matched) && !completed) {
      setCompleted(true)
      setTimeout(() => onLevelComplete(), 600)
    }
  }, [cards, completed, onLevelComplete])

  const handleClick = (id: number) => {
    if (disabled) return
    if (flippedIds.includes(id)) return

    const newFlipped = [...flippedIds, id]
    setFlippedIds(newFlipped)
    setCards(prev => prev.map(c => c.id === id ? { ...c, flipped: true } : c))

    if (newFlipped.length === 2) {
      const newMoves = moves + 1
      setMoves(newMoves)
      onMovesChange(newMoves)
      setDisabled(true)

      const [first, second] = newFlipped
      const card1 = cards.find(c => c.id === first)!
      const card2 = cards.find(c => c.id === second)!

      if (card1.pairId === card2.pairId && card1.id !== card2.id) {
        const newCombo = combo + 1
        setCombo(newCombo)
        onComboChange(newCombo)
        const comboBonus = Math.min(newCombo, 5) * 10
        const points = 100 + comboBonus
        const newScore = score + points
        setScore(newScore)
        onScoreChange(newScore)

        setMatchReveal(true)
        setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === first || c.id === second ? { ...c, matched: true } : c
          ))
          setMatchReveal(false)
          setFlippedIds([])
          setDisabled(false)
          onMatch(card1.word)
        }, 800)
      } else {
        setCombo(0)
        onComboChange(0)
        onMismatch()
        timerRef.current = setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === first || c.id === second ? { ...c, flipped: false } : c
          ))
          setFlippedIds([])
          setDisabled(false)
        }, 1000)
      }
    }
  }

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const gridCols = `repeat(${config.cols}, 1fr)`
  const displayMode = gameMode === 'challenge' ? 'image-only' : config.displayMode

  return (
    <div className="game-board-container">
      <div
        className="game-board"
        style={{ gridTemplateColumns: gridCols }}
      >
        {cards.map(card => (
          <MemoryCard
            key={card.id}
            card={card}
            displayMode={displayMode}
            onClick={() => handleClick(card.id)}
            disabled={disabled}
            showMatchReveal={matchReveal}
          />
        ))}
      </div>
    </div>
  )
}

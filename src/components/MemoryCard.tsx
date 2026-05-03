import { type Word } from '../data/words'

export interface CardData {
  id: number
  pairId: number
  word: Word
  variant: 'same' | 'en' | 'zh-img'
  flipped: boolean
  matched: boolean
}

interface Props {
  card: CardData
  displayMode: string
  onClick: () => void
  disabled: boolean
  showMatchReveal: boolean
}

export default function MemoryCard({ card, displayMode, onClick, disabled, showMatchReveal }: Props) {
  const { flipped, matched, variant, word } = card
  const isFlipped = flipped || matched

  const showEnglish = (() => {
    if (variant === 'zh-img') return false
    return true
  })()

  const showChinese = (() => {
    if (displayMode === 'image-only' && !matched && !showMatchReveal) return false
    if (displayMode === 'mixed' && variant === 'en' && !matched && !showMatchReveal) return false
    if (displayMode === 'compact') return true
    return true
  })()

  const showEmoji = (() => {
    if (variant === 'en') return false
    return true
  })()

  const chineseSize = displayMode === 'compact' ? 'text-xs' : 'text-sm'

  return (
    <div
      className={`memory-card ${isFlipped ? 'flipped' : ''} ${matched ? 'matched' : ''}`}
      onClick={() => {
        if (!disabled && !flipped && !matched) onClick()
      }}
    >
      <div className="card-inner">
        <div className="card-front">
          {variant === 'zh-img' ? (
            <div className="card-content zh-img-card">
              <span className="card-emoji-lg">{word.emoji}</span>
              {showChinese && <span className={`card-chinese ${chineseSize}`}>{word.chinese}</span>}
            </div>
          ) : variant === 'en' ? (
            <div className="card-content en-card">
              <span className="card-english-lg">{word.english}</span>
              {showChinese && <span className={`card-chinese ${chineseSize}`}>{word.chinese}</span>}
            </div>
          ) : (
            <div className="card-content full-card">
              <span className="card-emoji">{word.emoji}</span>
              <span className="card-english">{word.english}</span>
              {showChinese && <span className={`card-chinese ${chineseSize}`}>{word.chinese}</span>}
            </div>
          )}
        </div>
        <div className="card-back">
          <div className="card-back-pattern">
            <span className="back-icon">⭐</span>
          </div>
        </div>
      </div>
    </div>
  )
}

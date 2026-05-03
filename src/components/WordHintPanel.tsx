import { useEffect, useRef } from 'react'
import { type Word } from '../data/words'

interface Props {
  word: Word | null
  soundOn: boolean
}

export default function WordHintPanel({ word, soundOn }: Props) {
  const prevWordRef = useRef<string | null>(null)

  useEffect(() => {
    if (word && word.english !== prevWordRef.current && soundOn) {
      prevWordRef.current = word.english
      speak(word.english)
    }
  }, [word, soundOn])

  if (!word) {
    return (
      <div className="hint-panel">
        <p className="hint-placeholder">Flip two cards to find a matching pair!</p>
      </div>
    )
  }

  return (
    <div className="hint-panel hint-animate">
      <div className="hint-content">
        <span className="hint-emoji">{word.emoji}</span>
        <div className="hint-text">
          <strong className="hint-word" onClick={() => soundOn && speak(word.english)} style={{ cursor: 'pointer' }}>
            {word.english}
          </strong>
          <span className="hint-meaning">means <em>{word.chinese}</em></span>
          <span className="hint-example">"{word.example}"</span>
        </div>
        {soundOn && (
          <button className="btn-speak" onClick={() => speak(word.english)} title="Listen">🔊</button>
        )}
      </div>
    </div>
  )
}

function speak(text: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = 0.85
  utterance.pitch = 1.1
  window.speechSynthesis.speak(utterance)
}

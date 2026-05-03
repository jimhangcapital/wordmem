export interface Word {
  english: string
  chinese: string
  emoji: string
  example: string
}

export const stage1: Word[] = [
  { english: 'apple', chinese: '苹果', emoji: '🍎', example: 'I eat an apple every day.' },
  { english: 'rabbit', chinese: '兔子', emoji: '🐰', example: 'The rabbit is jumping in the garden.' },
  { english: 'brave', chinese: '勇敢的', emoji: '🦁', example: 'The brave knight saved the village.' },
  { english: 'happy', chinese: '开心的', emoji: '😊', example: 'She feels happy on her birthday.' },
  { english: 'quiet', chinese: '安静', emoji: '🤫', example: 'The library is very quiet.' },
  { english: 'bright', chinese: '明亮的', emoji: '☀️', example: 'The bright sun shines in the sky.' },
  { english: 'forest', chinese: '森林', emoji: '🌲', example: 'We walked through the deep forest.' },
  { english: 'castle', chinese: '城堡', emoji: '🏰', example: 'The princess lives in a big castle.' },
]

export const stage2: Word[] = [
  { english: 'elegant', chinese: '优雅的', emoji: '💃', example: 'She is an elegant dancer.' },
  { english: 'curious', chinese: '好奇的', emoji: '🧐', example: 'The curious cat explored the room.' },
  { english: 'gentle', chinese: '温柔', emoji: '🦢', example: 'He has a gentle voice.' },
  { english: 'ancient', chinese: '古老的', emoji: '🏛️', example: 'This is an ancient temple.' },
  { english: 'mysterious', chinese: '神秘', emoji: '🌌', example: 'The mysterious light appeared at night.' },
  { english: 'sparkling', chinese: '闪闪发光', emoji: '✨', example: 'The sparkling stars filled the sky.' },
  { english: 'adventure', chinese: '冒险', emoji: '🗺️', example: 'They went on a great adventure.' },
  { english: 'treasure', chinese: '宝藏', emoji: '💎', example: 'The pirates found hidden treasure.' },
]

export const stage3: Word[] = [
  { english: 'confidence', chinese: '自信', emoji: '💪', example: 'She has the confidence to speak up.' },
  { english: 'patience', chinese: '耐心', emoji: '🧘', example: 'Learning takes time and patience.' },
  { english: 'imagination', chinese: '想象力', emoji: '🌈', example: 'Use your imagination to create stories.' },
  { english: 'creative', chinese: '有创造力的', emoji: '🎨', example: 'She is a creative artist.' },
  { english: 'responsible', chinese: '负责任的', emoji: '🤝', example: 'He is a responsible team leader.' },
  { english: 'generous', chinese: '慷慨的', emoji: '🎁', example: 'The generous king shared his food.' },
  { english: 'wisdom', chinese: '智慧', emoji: '🦉', example: 'The owl is a symbol of wisdom.' },
  { english: 'courage', chinese: '勇气', emoji: '⚔️', example: 'It takes courage to try new things.' },
]

export const allStages: Word[][] = [stage1, stage2, stage3]

export interface LevelConfig {
  rows: number
  cols: number
  pairs: number
  stageRange: [number, number]
  displayMode: 'full' | 'compact' | 'image-only' | 'mixed'
  label: string
}

export const levels: LevelConfig[] = [
  { rows: 4, cols: 4, pairs: 8, stageRange: [0, 0], displayMode: 'full', label: 'Level 1' },
  { rows: 4, cols: 5, pairs: 10, stageRange: [0, 1], displayMode: 'full', label: 'Level 2' },
  { rows: 5, cols: 6, pairs: 15, stageRange: [0, 2], displayMode: 'compact', label: 'Level 3' },
  { rows: 6, cols: 6, pairs: 18, stageRange: [0, 2], displayMode: 'image-only', label: 'Level 4' },
  { rows: 6, cols: 8, pairs: 24, stageRange: [0, 2], displayMode: 'mixed', label: 'Level 5' },
]

export function getWordsForLevel(levelIndex: number): Word[] {
  const config = levels[levelIndex]
  const [start, end] = config.stageRange
  let pool: Word[] = []
  for (let i = start; i <= end; i++) {
    pool = pool.concat(allStages[i])
  }
  return pool
}

export function shuffle<T>(array: T[]): T[] {
  const a = [...array]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

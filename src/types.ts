export type Difficulty = 'beginner' | 'intermediate' | 'real' | 'extreme'

export type OpenMode = 'auto' | 'refresh'

export type AppView = 'training' | 'workshop' | 'records'

export type RecordView = 'ticketing' | 'workshop'

export type SeatCategory = 'floor' | 'front' | 'side'

export type FlowStep =
  | 'performance'
  | 'waiting'
  | 'queue'
  | 'schedule'
  | 'captcha'
  | 'zone'
  | 'seats'
  | 'result'

export type NoiseLevel = 0 | 1 | 2 | 3

export interface CaptchaOptions {
  enabled: boolean
  length: number
  letterRatio: number
  caseSensitive: boolean
  noise: NoiseLevel
  distortion: NoiseLevel
  timeLimit: number
  displayDelay: number
  releaseOnWrong: boolean
  wrongAction: 'captcha' | 'seats'
}

export interface DifficultyProfile {
  key: Difficulty
  label: string
  description: string
  captcha: CaptchaOptions
  queue: [number, number]
  takeoverRate: number
  takeoverBurst: number
}

export interface Seat {
  id: string
  category: SeatCategory
  zone: string
  row: string
  number: number
  status: 'available' | 'taken' | 'sold'
}

export interface PracticeSchedule {
  accessedAt: number
  eventTimestamp: number
  date: string
  dateShort: string
  time: string
  weekday: string
  year: string
  month: string
  day: string
}

export interface CaptchaMetrics {
  shownAt: number | null
  firstKeyMs: number | null
  inputCompleteMs: number | null
  solvedMs: number | null
  wrongCount: number
  refreshCount: number
  refreshDelayMs: number
  typedCharacters: number
  timedOut: boolean
}

export interface TrainingRecord {
  id: string
  createdAt: number
  difficulty: Difficulty
  success: boolean
  reactionMs: number | null
  queueStart: number
  seatSelectionMs: number | null
  mistakes: number
  selectedSeat: string | null
  captchaEnabled: boolean
  captchaShownAt: number | null
  captchaFirstKeyMs: number | null
  captchaInputCompleteMs: number | null
  captchaSolvedMs: number | null
  captchaWrongCount: number
  captchaRefreshCount: number
  captchaRefreshDelayMs: number
  typingCpm: number | null
  timedOut: boolean
  totalDurationMs?: number | null
  showId?: string
  selectedZone?: SeatCategory | null
  eventDate?: string
  eventTime?: string
}

export interface WorkshopRecord {
  id: string
  createdAt: number
  targetAt: number
  clickedAt: number
  offsetMs: number
  earlyClicks: number
}

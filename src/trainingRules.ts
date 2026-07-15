import type { Difficulty, Seat, SeatCategory } from './types'

export const QUEUE_FAILURE_THRESHOLD = 7000
export const FLOOR_SELLOUT_QUEUE_THRESHOLD = 300
export const FRONT_SELLOUT_QUEUE_THRESHOLD = 2000
export const COMPETITIVE_SEAT_SELLOUT_MS = 55000

export function isQueueFailure(position: number) {
  return position >= QUEUE_FAILURE_THRESHOLD
}

export function showsCaptchaTimeoutPopup(difficulty: Difficulty) {
  return difficulty === 'real' || difficulty === 'extreme'
}

export function isCompetitiveDifficulty(difficulty: Difficulty) {
  return difficulty === 'real' || difficulty === 'extreme'
}

export function getQueueSoldOutCategories(difficulty: Difficulty, queuePosition: number): SeatCategory[] {
  if (!isCompetitiveDifficulty(difficulty)) return []
  const categories: SeatCategory[] = []
  if (queuePosition > FLOOR_SELLOUT_QUEUE_THRESHOLD) categories.push('floor')
  if (queuePosition > FRONT_SELLOUT_QUEUE_THRESHOLD) categories.push('front')
  return categories
}

export function applyQueueSeatSellout(seats: Seat[], difficulty: Difficulty, queuePosition: number): Seat[] {
  const soldOutCategories = new Set(getQueueSoldOutCategories(difficulty, queuePosition))
  if (!soldOutCategories.size) return seats
  return seats.map((seat) => soldOutCategories.has(seat.category) && seat.status === 'available' ? { ...seat, status: 'sold' as const } : seat)
}

export function getRequiredTakeoverBurst(availableSeats: number, elapsedMs: number, intervalMs: number) {
  if (availableSeats <= 0) return 0
  const remainingMs = Math.max(intervalMs, COMPETITIVE_SEAT_SELLOUT_MS - elapsedMs)
  const remainingTicks = Math.max(1, Math.floor(remainingMs / intervalMs))
  return Math.ceil(availableSeats / remainingTicks)
}

export function getFrontmostSeatCandidates(seats: Seat[]) {
  if (!seats.length) return []
  let frontRow = seats[0].row
  for (let index = 1; index < seats.length; index += 1) {
    if (seats[index].row < frontRow) frontRow = seats[index].row
  }
  return seats.filter((seat) => seat.row === frontRow)
}

export function isSeatUnavailable(seat: Seat) {
  return seat.status !== 'available'
}

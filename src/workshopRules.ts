export const DEFAULT_WORKSHOP_DELAY_MS = 5000

export function createWorkshopTarget(now = Date.now(), delayMs = DEFAULT_WORKSHOP_DELAY_MS) {
  return Math.ceil((now + delayMs) / 1000) * 1000
}

export function getWorkshopClickOffset(targetAt: number, clickedAt: number) {
  return clickedAt - targetAt
}

export function isWorkshopClickEarly(targetAt: number, clickedAt: number) {
  return getWorkshopClickOffset(targetAt, clickedAt) < 0
}

export function toLocalDateTimeInput(timestamp: number) {
  const date = new Date(timestamp)
  const pad = (value: number, length = 2) => String(value).padStart(length, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`
}

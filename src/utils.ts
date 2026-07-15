export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function formatServerTime(timestamp: number) {
  const date = new Date(timestamp)
  const datePart = new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(date)
    .replace(/\. /g, '.')
    .replace('.', '.')
  const time = [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map((part) => String(part).padStart(2, '0'))
    .join(':')
  return `${datePart} ${time}.${String(date.getMilliseconds()).padStart(3, '0')}`
}

export function formatDuration(milliseconds: number, includeMs = false) {
  const safe = Math.max(0, milliseconds)
  const minutes = Math.floor(safe / 60000)
  const seconds = Math.floor((safe % 60000) / 1000)
  const ms = Math.floor(safe % 1000)
  const base = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  return includeMs ? `${base}.${String(ms).padStart(3, '0')}` : base
}

export function formatMetric(milliseconds: number | null) {
  if (milliseconds === null) return '—'
  if (milliseconds < 1000) return `${Math.round(milliseconds)}ms`
  return `${(milliseconds / 1000).toFixed(2)}초`
}

export function average(values: Array<number | null>) {
  const valid = values.filter((value): value is number => value !== null)
  if (!valid.length) return null
  return valid.reduce((sum, value) => sum + value, 0) / valid.length
}

export function seatLabel(id: string | null) {
  if (!id) return '선택 전'
  const [zone, row, number] = id.split('-')
  return `${zone}구역 ${row}열 ${String(number).padStart(2, '0')}번`
}

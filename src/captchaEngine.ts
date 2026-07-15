import type { CaptchaOptions } from './types'

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ'
const NUMBERS = '23456789'

export function normalizeCaptchaValue(value: string, caseSensitive: boolean) {
  const normalized = value.normalize('NFKC').trim()
  return caseSensitive ? normalized : normalized.toUpperCase()
}

export function verifyCaptchaValue(answer: string, input: string, caseSensitive: boolean) {
  return normalizeCaptchaValue(input, caseSensitive) === normalizeCaptchaValue(answer, caseSensitive)
}

export function generateCaptchaCode(options: Pick<CaptchaOptions, 'length' | 'letterRatio'>) {
  const countLetters = Math.round(options.length * options.letterRatio)
  const pool = Array.from({ length: options.length }, (_, index) => {
    const source = index < countLetters ? LETTERS : NUMBERS
    return source[Math.floor(Math.random() * source.length)]
  })

  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[pool[index], pool[swap]] = [pool[swap], pool[index]]
  }

  return pool.join('')
}

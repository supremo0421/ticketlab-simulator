import assert from 'node:assert/strict'
import test from 'node:test'
import { generateCaptchaCode, normalizeCaptchaValue, verifyCaptchaValue } from '../src/captchaEngine.ts'

test('case-insensitive verification normalizes case and surrounding spaces', () => {
  assert.equal(verifyCaptchaValue('AB7Z', '  ab7z  ', false), true)
})

test('full-width letters and numbers are normalized before verification', () => {
  assert.equal(verifyCaptchaValue('AB27', 'ＡＢ２７', false), true)
  assert.equal(normalizeCaptchaValue('  ＡＢ２７  ', false), 'AB27')
})

test('case-sensitive verification preserves the actual typed case', () => {
  assert.equal(verifyCaptchaValue('AB7Z', 'AB7Z', true), true)
  assert.equal(verifyCaptchaValue('AB7Z', 'ab7z', true), false)
})

test('generated codes honor length and exclude ambiguous characters', () => {
  for (let index = 0; index < 100; index += 1) {
    const code = generateCaptchaCode({ length: 6, letterRatio: 0.65 })
    assert.equal(code.length, 6)
    assert.match(code, /^[A-HJ-KM-NP-Z2-9]+$/)
    assert.doesNotMatch(code, /[O0I1L]/)
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { createWorkshopTarget, getWorkshopClickOffset, isWorkshopClickEarly, toLocalDateTimeInput } from '../src/workshopRules.ts'

test('공방 목표 시각은 기본적으로 5초 뒤의 온전한 초로 설정한다', () => {
  assert.equal(createWorkshopTarget(1001), 7000)
  assert.equal(createWorkshopTarget(2000), 7000)
})

test('목표 시각 전 클릭과 목표 시각 이후 클릭을 밀리초 단위로 구분한다', () => {
  assert.equal(getWorkshopClickOffset(10000, 9876), -124)
  assert.equal(isWorkshopClickEarly(10000, 9999), true)
  assert.equal(isWorkshopClickEarly(10000, 10000), false)
  assert.equal(getWorkshopClickOffset(10000, 10017), 17)
})

test('datetime-local 입력값에 밀리초를 포함한다', () => {
  const value = toLocalDateTimeInput(new Date(2026, 6, 15, 20, 1, 2, 345).getTime())
  assert.equal(value, '2026-07-15T20:01:02.345')
})

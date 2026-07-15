import test from 'node:test'
import assert from 'node:assert/strict'
import { applyQueueSeatSellout, getFrontmostSeatCandidates, getQueueSoldOutCategories, getRequiredTakeoverBurst, isQueueFailure, QUEUE_FAILURE_THRESHOLD, isSeatUnavailable, showsCaptchaTimeoutPopup } from '../src/trainingRules.ts'
import type { Seat } from '../src/types.ts'

test('대기번호 7,000번부터 대기열 실패로 처리한다', () => {
  assert.equal(QUEUE_FAILURE_THRESHOLD, 7000)
  assert.equal(isQueueFailure(6999), false)
  assert.equal(isQueueFailure(7000), true)
  assert.equal(isQueueFailure(15000), true)
})

test('보안문자 시간 초과 팝업은 실전과 극한 모드에서만 표시한다', () => {
  assert.equal(showsCaptchaTimeoutPopup('beginner'), false)
  assert.equal(showsCaptchaTimeoutPopup('intermediate'), false)
  assert.equal(showsCaptchaTimeoutPopup('real'), true)
  assert.equal(showsCaptchaTimeoutPopup('extreme'), true)
})

test('실전과 극한은 대기번호 300 초과 시 플로어, 2,000 초과 시 정면까지 매진된다', () => {
  assert.deepEqual(getQueueSoldOutCategories('real', 300), [])
  assert.deepEqual(getQueueSoldOutCategories('real', 301), ['floor'])
  assert.deepEqual(getQueueSoldOutCategories('extreme', 2000), ['floor'])
  assert.deepEqual(getQueueSoldOutCategories('extreme', 2001), ['floor', 'front'])
  assert.deepEqual(getQueueSoldOutCategories('intermediate', 5000), [])

  const seats: Seat[] = [
    { id: 'floor', category: 'floor', zone: 'F1', row: 'A', number: 1, status: 'available' },
    { id: 'front', category: 'front', zone: 'A', row: 'A', number: 1, status: 'available' },
    { id: 'side', category: 'side', zone: 'L', row: 'A', number: 1, status: 'available' },
  ]
  assert.deepEqual(applyQueueSeatSellout(seats, 'real', 2001).map((seat) => seat.status), ['sold', 'sold', 'available'])
})

test('실전과 극한의 남은 좌석은 60초 안에 모두 소진되는 묶음 크기를 계산한다', () => {
  let remaining = 576
  let elapsed = 0
  while (remaining > 0 && elapsed < 60000) {
    remaining = Math.max(0, remaining - getRequiredTakeoverBurst(remaining, elapsed, 360))
    elapsed += 360
  }
  assert.equal(remaining, 0)
  assert.ok(elapsed < 60000)
})

test('자동 선점 좌석은 각 구역의 가장 앞줄부터 선택한다', () => {
  const seats: Seat[] = [
    { id: 'b-1', category: 'side', zone: 'L', row: 'B', number: 1, status: 'available' },
    { id: 'a-1', category: 'side', zone: 'L', row: 'A', number: 1, status: 'available' },
    { id: 'c-1', category: 'side', zone: 'R', row: 'C', number: 1, status: 'available' },
    { id: 'a-2', category: 'side', zone: 'R', row: 'A', number: 2, status: 'available' },
  ]
  assert.deepEqual(getFrontmostSeatCandidates(seats).map((seat) => seat.id), ['a-1', 'a-2'])
  assert.deepEqual(getFrontmostSeatCandidates(seats.filter((seat) => seat.row !== 'A')).map((seat) => seat.id), ['b-1'])
})

test('판매 완료 또는 다른 사용자가 선점한 좌석은 선택할 수 없다', () => {
  const seat = (status: Seat['status']): Seat => ({ id: status, category: 'floor', zone: 'F1', row: 'A', number: 1, status })
  assert.equal(isSeatUnavailable(seat('available')), false)
  assert.equal(isSeatUnavailable(seat('taken')), true)
  assert.equal(isSeatUnavailable(seat('sold')), true)
})

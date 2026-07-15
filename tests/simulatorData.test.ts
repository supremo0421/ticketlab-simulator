import test from 'node:test'
import assert from 'node:assert/strict'
import { createPracticeSchedule, createSeats, difficultyProfiles, seatTakeoverWeights } from '../src/data.ts'

test('접속 날짜를 공연일로, 다음 정각을 공연 시간으로 계산한다', () => {
  const accessedAt = new Date(2026, 6, 15, 8, 1, 42, 123).getTime()
  const schedule = createPracticeSchedule(accessedAt)

  assert.equal(schedule.date, '2026.07.15')
  assert.equal(schedule.time, '09:00')
  assert.equal(new Date(schedule.eventTimestamp).getMinutes(), 0)
  assert.equal(new Date(schedule.eventTimestamp).getSeconds(), 0)
})

test('플로어, 정면, 사이드 좌석을 동일한 규모로 생성한다', () => {
  const seats = createSeats(20260715)
  const counts = seats.reduce<Record<string, number>>((result, seat) => {
    result[seat.category] = (result[seat.category] ?? 0) + 1
    return result
  }, {})

  assert.deepEqual(counts, { floor: 192, front: 192, side: 192 })
  assert.ok(seats.every((seat) => ['available', 'taken', 'sold'].includes(seat.status)))
})

test('좌석 선점 가중치는 플로어, 정면, 사이드 순으로 높다', () => {
  assert.ok(seatTakeoverWeights.floor > seatTakeoverWeights.front)
  assert.ok(seatTakeoverWeights.front > seatTakeoverWeights.side)
})

test('실전과 극한은 더 큰 선점 묶음과 5초 보안문자 제한을 사용한다', () => {
  assert.equal(difficultyProfiles.real.takeoverBurst, 2)
  assert.equal(difficultyProfiles.extreme.takeoverBurst, 4)
  assert.equal(difficultyProfiles.real.captcha.timeLimit, 5)
  assert.equal(difficultyProfiles.extreme.captcha.timeLimit, 5)
})

test('실전과 극한 대기번호는 7,000번 실패 기준의 양쪽 결과를 모두 만든다', () => {
  assert.ok(difficultyProfiles.real.queue[0] < 7000)
  assert.ok(difficultyProfiles.real.queue[1] >= 7000)
  assert.ok(difficultyProfiles.extreme.queue[0] < 7000)
  assert.ok(difficultyProfiles.extreme.queue[1] >= 7000)
})

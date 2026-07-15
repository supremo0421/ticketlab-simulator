import type { Difficulty, DifficultyProfile, PracticeSchedule, Seat, SeatCategory } from './types'

export const difficultyProfiles: Record<Difficulty, DifficultyProfile> = {
  beginner: {
    key: 'beginner',
    label: '초급',
    description: '여유로운 입문 훈련',
    queue: [800, 1800],
    takeoverRate: 0.025,
    takeoverBurst: 1,
    captcha: {
      enabled: true,
      length: 4,
      letterRatio: 0.65,
      caseSensitive: false,
      noise: 0,
      distortion: 0,
      timeLimit: 45,
      displayDelay: 0,
      releaseOnWrong: false,
      wrongAction: 'captcha',
    },
  },
  intermediate: {
    key: 'intermediate',
    label: '중급',
    description: '약한 경쟁과 왜곡',
    queue: [2500, 5500],
    takeoverRate: 0.045,
    takeoverBurst: 1,
    captcha: {
      enabled: true,
      length: 5,
      letterRatio: 0.65,
      caseSensitive: false,
      noise: 1,
      distortion: 1,
      timeLimit: 30,
      displayDelay: 0,
      releaseOnWrong: false,
      wrongAction: 'captcha',
    },
  },
  real: {
    key: 'real',
    label: '실전',
    description: '빠른 경쟁과 방해선',
    queue: [4500, 9500],
    takeoverRate: 0.08,
    takeoverBurst: 2,
    captcha: {
      enabled: true,
      length: 6,
      letterRatio: 0.65,
      caseSensitive: false,
      noise: 2,
      distortion: 2,
      timeLimit: 5,
      displayDelay: 0,
      releaseOnWrong: false,
      wrongAction: 'captcha',
    },
  },
  extreme: {
    key: 'extreme',
    label: '극한',
    description: '최고 속도와 강한 왜곡',
    queue: [5500, 12000],
    takeoverRate: 0.13,
    takeoverBurst: 4,
    captcha: {
      enabled: true,
      length: 6,
      letterRatio: 0.58,
      caseSensitive: false,
      noise: 3,
      distortion: 3,
      timeLimit: 5,
      displayDelay: 650,
      releaseOnWrong: false,
      wrongAction: 'captcha',
    },
  },
}

export const difficultyOrder: Difficulty[] = ['beginner', 'intermediate', 'real', 'extreme']

export const progressSteps = [
  { id: 'performance', label: '공연 선택' },
  { id: 'waiting', label: '오픈 대기' },
  { id: 'queue', label: '가상 대기열' },
  { id: 'schedule', label: '회차 선택' },
  { id: 'captcha', label: '보안문자' },
  { id: 'zone', label: '구역 선택' },
  { id: 'seats', label: '좌석 선택' },
  { id: 'result', label: '결과' },
] as const

export const shows = [
  { id: 'nswer', title: 'NSWER VACATION', kind: 'FAN MEETING', hall: 'MIXXTOPIA', artLabel: 'N' },
  { id: 'frontier', title: 'FRONTIER', kind: 'CONCERT', hall: 'MIXXTOPIA', artLabel: 'F' },
]

export const seatSections: Array<{ id: SeatCategory; label: string; english: string; zones: string[]; speed: string; description: string }> = [
  { id: 'floor', label: '플로어', english: 'FLOOR', zones: ['F1', 'F2'], speed: '가장 빠름', description: '무대와 가장 가까운 플로어 구역' },
  { id: 'front', label: '정면 좌석', english: 'FRONT', zones: ['A', 'B'], speed: '빠름', description: '무대 전체를 정면으로 보는 중앙 좌석' },
  { id: 'side', label: '사이드 좌석', english: 'SIDE', zones: ['L', 'R'], speed: '보통', description: '좌우 측면에서 무대를 바라보는 좌석' },
]

export const seatTakeoverWeights: Record<SeatCategory, number> = {
  floor: 6,
  front: 3,
  side: 1,
}

const rows = 'ABCDEFGH'.split('')

export function createPracticeSchedule(accessedAt = Date.now()): PracticeSchedule {
  const accessed = new Date(accessedAt)
  const event = new Date(accessedAt)
  event.setHours(event.getHours() + 1, 0, 0, 0)
  const pad = (value: number) => String(value).padStart(2, '0')
  const year = String(accessed.getFullYear())
  const month = pad(accessed.getMonth() + 1)
  const day = pad(accessed.getDate())
  return {
    accessedAt,
    eventTimestamp: event.getTime(),
    date: `${year}.${month}.${day}`,
    dateShort: `${month}.${day}`,
    time: `${pad(event.getHours())}:00`,
    weekday: new Intl.DateTimeFormat('ko-KR', { weekday: 'short' }).format(accessed),
    year,
    month,
    day,
  }
}

export function createSeats(seed = Date.now()): Seat[] {
  let value = seed % 2147483647
  const random = () => {
    value = (value * 48271) % 2147483647
    return value / 2147483647
  }

  return seatSections.flatMap((section) =>
    section.zones.flatMap((zone) =>
      rows.flatMap((row) =>
        Array.from({ length: 12 }, (_, index) => {
          const chance = random()
          const takenThreshold = section.id === 'floor' ? 0.26 : section.id === 'front' ? 0.18 : 0.11
          return {
            id: `${zone}-${row}-${index + 1}`,
            category: section.id,
            zone,
            row,
            number: index + 1,
            status: chance < 0.06 ? 'sold' : chance < takenThreshold ? 'taken' : 'available',
          } satisfies Seat
        }),
      ),
    ),
  )
}

import { ArrowRight, CalendarDays, CheckCircle2, CircleX, Clock3, Info, MousePointer2, TimerReset, Users } from 'lucide-react'
import { useState } from 'react'
import { difficultyProfiles, seatSections, shows } from '../data'
import type { Difficulty, PracticeSchedule, Seat, SeatCategory } from '../types'
import { formatDuration, seatLabel } from '../utils'
import { SeatMap } from './SeatMap'

interface Props {
  now: number
  showId: string
  difficulty: Difficulty
  schedule: PracticeSchedule
  seats: Seat[]
  selectedZone: SeatCategory
  selectedSeat: string | null
  holdUntil: number | null
  mistakes: number
  onSeatClick: (seat: Seat) => void
  onContinue: () => void
  onRelease: () => void
  onBackToZones: () => void
}

export function SeatsScreen({ now, showId, difficulty, schedule, seats, selectedZone, selectedSeat, holdUntil, mistakes, onSeatClick, onContinue, onRelease, onBackToZones }: Props) {
  const show = shows.find((item) => item.id === showId) ?? shows[0]
  const section = seatSections.find((item) => item.id === selectedZone) ?? seatSections[0]
  const remaining = holdUntil ? Math.max(0, holdUntil - now) : 60000
  const visibleSeats = seats.filter((seat) => seat.category === selectedZone)
  const selectedSeatIsAvailable = selectedSeat ? visibleSeats.some((seat) => seat.id === selectedSeat && seat.status === 'available') : false
  const available = visibleSeats.filter((seat) => seat.status === 'available').length - (selectedSeatIsAvailable ? 1 : 0)
  const zoneSoldOut = !visibleSeats.some((seat) => seat.status === 'available')
  const [concurrentUsers] = useState(() => Math.floor(7600 + Math.random() * 900))
  return (
    <main className="screen seat-screen">
      <div className="live-strip"><span><i /> LIVE</span><strong>현재 단계: 좌석 선택</strong><em><Users /> 동시 접속 {concurrentUsers.toLocaleString('ko-KR')}명</em><em><TimerReset /> 좌석 자동 갱신</em></div>
      <div className="seat-layout">
        <section className="seat-main">
          <div className="seat-heading"><span className="section-index">{section.english} · SEAT MAP</span><h1>{section.label}에서 좌석을 선택하세요.</h1><p>선택은 60초간 유지되지만, 확정 전에 다른 사용자가 먼저 선점할 수 있습니다.</p></div>
          {zoneSoldOut ? <div className="seat-soldout-notice" role="status"><CircleX /><span><strong>선택 가능한 좌석이 모두 판매되었습니다.</strong><small>좌석 배치도는 유지됩니다. 다른 구역에서 남은 좌석을 확인해 주세요.</small></span><button className="secondary-button" type="button" onClick={onBackToZones}>다른 구역 선택 <ArrowRight /></button></div> : null}
          <SeatMap seats={visibleSeats} category={selectedZone} selectedSeat={selectedSeat} onSeatClick={onSeatClick} />
          <div className="seat-map-foot"><span><Info /> 좌석은 1개만 선택할 수 있습니다.</span><span>선택 가능 <strong>{available}</strong>석</span></div>
        </section>
        <aside className="seat-summary">
          <div className="summary-show"><span>{show.kind}</span><h2>{show.title}</h2><p><CalendarDays /> {schedule.date} ({schedule.weekday})</p><p><Clock3 /> {schedule.time} · {show.hall}</p></div>
          <div className="summary-row"><span>선택 구역</span><strong>{section.label}</strong></div>
          <div className="selected-seat-summary"><span>선택 좌석</span><strong className={selectedSeat ? '' : 'empty'}>{seatLabel(selectedSeat)}</strong>{selectedSeat ? <small><CheckCircle2 /> 확정 대기 중</small> : <small><MousePointer2 /> 배치도에서 좌석을 고르세요</small>}</div>
          <div className="hold-summary"><div><span>잔여 시간</span><strong>{selectedSeat ? formatDuration(remaining, true) : '01:00.000'}</strong></div><div className="timer-ring" style={{ '--progress': `${Math.max(0, remaining / 600)}%` } as React.CSSProperties}><span>{Math.ceil(remaining / 1000)}<small>초</small></span></div></div>
          <div className="summary-row"><span>난이도</span><strong>{difficultyProfiles[difficulty].label}</strong></div>
          <div className="summary-row"><span>실수</span><strong>{mistakes}회</strong></div>
          <div className="seat-legend"><span><i className="available" /> 선택 가능</span><span><i className="selected" /> 선택됨</span><span><i className="taken" /> 다른 사용자</span><span><i className="sold" /> 판매 완료</span></div>
          <button className="primary-button summary-action" type="button" disabled={!selectedSeat} onClick={onContinue}>선택 완료 <ArrowRight /></button>
          <button className="secondary-button" type="button" disabled={!selectedSeat} onClick={onRelease}>선택 해제</button>
        </aside>
      </div>
    </main>
  )
}

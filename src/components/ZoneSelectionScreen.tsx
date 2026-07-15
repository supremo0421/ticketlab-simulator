import { ArrowRight, Gauge, MapPin, Users } from 'lucide-react'
import { seatSections, shows } from '../data'
import type { PracticeSchedule, Seat, SeatCategory } from '../types'

interface Props {
  showId: string
  schedule: PracticeSchedule
  seats: Seat[]
  selectedZone: SeatCategory | null
  onZoneChange: (zone: SeatCategory) => void
  onContinue: () => void
}

export function ZoneSelectionScreen({ showId, schedule, seats, selectedZone, onZoneChange, onContinue }: Props) {
  const show = shows.find((item) => item.id === showId) ?? shows[0]

  return (
    <main className="screen zone-screen">
      <section className="schedule-heading zone-heading">
        <div><span className="section-index">VENUE ZONE</span><h1>먼저 좌석 구역을 선택하세요.</h1></div>
        <p>플로어부터 빠르게 소진됩니다.<br />선택 가능 수량은 실시간으로 변합니다.</p>
      </section>
      <div className="zone-layout">
        <section className="zone-map-panel">
          <div className="zone-stage"><span>MIXXTOPIA STAGE</span><strong>{show.title}</strong></div>
          <div className="zone-map" aria-label="공연장 구역 배치도">
            {seatSections.map((section) => {
              const available = seats.filter((seat) => seat.category === section.id && seat.status === 'available').length
              return (
                <button key={section.id} type="button" disabled={available === 0} className={`zone-area zone-area-${section.id} ${selectedZone === section.id ? 'selected' : ''} ${available === 0 ? 'soldout' : ''}`} onClick={() => onZoneChange(section.id)}>
                  <span>{section.english}</span>
                  <strong>{section.label}</strong>
                  <small>{available === 0 ? '매진' : `${available}석`}</small>
                </button>
              )
            })}
          </div>
          <div className="zone-speed-note"><Gauge /> 소진 속도: <strong>플로어</strong> → <strong>정면 좌석</strong> → <strong>사이드 좌석</strong> · 실전/극한 60초 이내</div>
        </section>
        <aside className="zone-list-panel">
          <div className="zone-show-summary"><span>{show.kind}</span><h2>{show.title}</h2><p><MapPin /> MIXXTOPIA</p><p>{schedule.date} ({schedule.weekday}) · {schedule.time}</p></div>
          <div className="zone-options">
            {seatSections.map((section) => {
              const available = seats.filter((seat) => seat.category === section.id && seat.status === 'available').length
              return (
                <button key={section.id} type="button" disabled={available === 0} className={`${selectedZone === section.id ? 'selected' : ''} ${available === 0 ? 'soldout' : ''}`} onClick={() => onZoneChange(section.id)}>
                  <i />
                  <span><strong>{section.label}</strong><small>{section.description}</small></span>
                  <em><Users /> {available === 0 ? '매진' : `${available}석`}</em>
                  <b>{available === 0 ? '매진' : section.speed}</b>
                </button>
              )
            })}
          </div>
          <button className="primary-button zone-continue" type="button" disabled={!selectedZone} onClick={onContinue}>상세 좌석 보기 <ArrowRight /></button>
        </aside>
      </div>
    </main>
  )
}

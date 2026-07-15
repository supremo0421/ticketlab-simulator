import { ArrowRight, CalendarDays, Clock3, MapPin, ShieldCheck } from 'lucide-react'
import { shows } from '../data'
import type { Difficulty, PracticeSchedule } from '../types'
import { DifficultyPicker } from './DifficultyPicker'

interface Props {
  difficulty: Difficulty
  schedule: PracticeSchedule
  selectedShowId: string
  onDifficultyChange: (difficulty: Difficulty) => void
  onShowChange: (id: string) => void
  onStart: () => void
}

export function PerformanceScreen({ difficulty, schedule, selectedShowId, onDifficultyChange, onShowChange, onStart }: Props) {
  return (
    <main className="screen performance-screen">
      <section className="performance-intro">
        <div>
          <span className="section-index">01 / MIXXTOPIA</span>
          <h1>연습할 공연을<br />선택하세요.</h1>
        </div>
        <p>실제 예매 사이트와 연결되지 않는 독립형 훈련 환경입니다.<br />오픈 타이밍부터 좌석 확보, 보안문자까지 한 흐름으로 연습합니다.</p>
      </section>
      <div className="show-list">
        {shows.map((show, index) => (
          <button key={show.id} type="button" className={`show-row ${selectedShowId === show.id ? 'selected' : ''}`} onClick={() => onShowChange(show.id)}>
            <span className="show-number">0{index + 1}</span>
            <span className={`show-art show-art-${show.id}`} aria-hidden="true"><i /><b>{show.artLabel}</b></span>
            <span className="show-main"><small>{show.kind}</small><strong>{show.title}</strong><em><CalendarDays size={15} /> {schedule.date} ({schedule.weekday}) · {schedule.time}</em></span>
            <span className="show-hall"><MapPin size={16} /> {show.hall}</span>
            <span className="select-indicator"><i />{selectedShowId === show.id ? '선택됨' : '선택'}</span>
          </button>
        ))}
      </div>
      <section className="level-section">
        <div className="level-title"><span className="section-index">02 / DIFFICULTY</span><h2>훈련 난이도</h2><p>대기열 속도, 좌석 경쟁, 보안문자 조건이 달라집니다.</p></div>
        <DifficultyPicker value={difficulty} onChange={onDifficultyChange} />
      </section>
      <div className="start-bar">
        <div><ShieldCheck size={20} /><span><strong>100% 로컬 시뮬레이션</strong><small>자동화·외부 연결·실제 결제 없음</small></span></div>
        <div><Clock3 size={20} /><span><strong>약 2분 소요</strong><small>결과는 이 브라우저에 저장</small></span></div>
        <button className="primary-button large" type="button" onClick={onStart}>오픈 대기 시작 <ArrowRight /></button>
      </div>
    </main>
  )
}

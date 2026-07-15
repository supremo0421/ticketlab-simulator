import { ArrowRight, CalendarDays, Check, Clock3, MapPin } from 'lucide-react'
import { shows } from '../data'
import type { PracticeSchedule } from '../types'

interface Props {
  showId: string
  schedule: PracticeSchedule
  session: string
  captchaEnabled: boolean
  onSessionChange: (session: string) => void
  onContinue: () => void
}

export function ScheduleScreen({ showId, schedule, session, captchaEnabled, onSessionChange, onContinue }: Props) {
  const show = shows.find((item) => item.id === showId) ?? shows[0]
  const sessions = [{ id: '1', day: schedule.day, weekday: schedule.weekday.replace('요일', ''), time: schedule.time, availability: '보통' }]
  return (
    <main className="screen schedule-screen">
      <section className="schedule-heading"><div><span className="section-index">DATE & SESSION</span><h1>날짜와 회차를 확인하세요.</h1></div><p>접속한 날짜와 다음 정각을 기준으로 자동 편성됩니다.<br />확인 후 보안문자 단계로 이동합니다.</p></section>
      <div className="schedule-layout">
        <aside className={`mini-poster mini-poster-${show.id}`}><span>{show.kind}</span><strong>{show.title}</strong><small>NMIXX · MIXXTOPIA</small><i /><p><MapPin size={15} /> {show.hall}</p></aside>
        <section className="session-panel">
          <div className="month-title"><CalendarDays /><span><small>{schedule.year}</small><strong>{schedule.month}월</strong></span></div>
          <div className="sessions">
            {sessions.map((item) => (
              <button key={item.id} type="button" className={session === item.id ? 'selected' : ''} onClick={() => onSessionChange(item.id)}>
                <span className="session-date"><small>{schedule.month}</small><strong>{item.day}</strong><em>{item.weekday}</em></span>
                <span className="session-time"><Clock3 /><small>{item.id}회차</small><strong>{item.time}</strong></span>
                <span className={`availability availability-${item.availability}`}>{item.availability}</span>
                <span className="radio">{session === item.id ? <Check /> : null}</span>
              </button>
            ))}
          </div>
          <div className="session-footer"><span>선택 회차<strong>{schedule.date} ({schedule.weekday}) · {sessions.find((item) => item.id === session)?.time}</strong></span><button className="primary-button" type="button" onClick={onContinue}>{captchaEnabled ? '보안문자 입력' : '구역 선택'} <ArrowRight /></button></div>
        </section>
      </div>
    </main>
  )
}

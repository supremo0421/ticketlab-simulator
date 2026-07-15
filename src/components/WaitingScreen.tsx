import { ArrowRight, CalendarDays, Clock3, RefreshCw, Settings2 } from 'lucide-react'
import type { Difficulty, OpenMode, PracticeSchedule } from '../types'
import { difficultyProfiles, shows } from '../data'
import { formatDuration, formatServerTime } from '../utils'
import { StatusTimeline } from './StatusTimeline'

interface Props {
  now: number
  openAt: number
  difficulty: Difficulty
  schedule: PracticeSchedule
  openMode: OpenMode
  showId: string
  onBook: () => void
  onOpenSettings: () => void
}

export function WaitingScreen({ now, openAt, difficulty, schedule, openMode, showId, onBook, onOpenSettings }: Props) {
  const opened = now >= openAt
  const show = shows.find((item) => item.id === showId) ?? shows[0]
  const remaining = Math.max(0, openAt - now)
  return (
    <main className="screen waiting-screen">
      <div className="waiting-grid">
        <section className="waiting-main">
          <span className="section-index">SERVER SYNCHRONIZED</span>
          <h1>{opened ? '예매가 시작됐습니다.' : '오픈 순간을 기다리세요.'}</h1>
          <p>{opened ? '지금 버튼을 눌러 반응시간을 기록하세요.' : openMode === 'auto' ? '버튼은 설정한 예매 오픈 시각에 자동으로 활성화됩니다.' : '새로고침 버튼을 눌러 오픈 순간을 직접 확인하세요.'}</p>
          <div className={`countdown-box ${opened ? 'opened' : ''}`}>
            <span>{opened ? 'BOOKING OPEN' : 'OPEN IN'}</span>
            <strong>{opened ? '00:00.000' : formatDuration(remaining, true)}</strong>
            <small>기준 시각 {formatServerTime(openAt)}</small>
          </div>
          <button className={`book-button ${openMode === 'refresh' ? 'refresh-mode' : ''}`} type="button" disabled={openMode === 'auto' && !opened} onClick={onBook}>
            <span>{openMode === 'refresh' ? (opened ? '새로고침하고 예매하기' : '오픈 확인 새로고침') : opened ? '예매하기' : '오픈 대기 중'}</span>{openMode === 'refresh' ? <RefreshCw /> : <ArrowRight />}
          </button>
          <div className="waiting-hint"><i /> {openMode === 'refresh' ? '오픈 전 새로고침은 실수 횟수로 기록됩니다.' : '서버 시간은 기기 시간을 기준으로 밀리초 단위 갱신됩니다.'}</div>
        </section>
        <aside className="waiting-aside">
          <div className={`aside-show-art aside-show-art-${show.id}`}><span>{show.kind}</span><strong>{show.title}</strong><i /></div>
          <div className="aside-copy"><small>NMIXX · {show.kind}</small><h2>{show.title}</h2><p><CalendarDays size={16} /> {schedule.date} ({schedule.weekday}) · {schedule.time}</p><p><Clock3 size={16} /> MIXXTOPIA · 1회차</p></div>
          <div className="aside-meta"><span>난이도<strong>{difficultyProfiles[difficulty].label}</strong></span><span>보안문자<strong>{difficultyProfiles[difficulty].captcha.length}자리</strong></span></div>
          <button className="secondary-button" type="button" onClick={onOpenSettings}><Settings2 size={17} /> 오픈 시간 변경</button>
        </aside>
      </div>
      <StatusTimeline openAt={openAt} now={now} />
    </main>
  )
}

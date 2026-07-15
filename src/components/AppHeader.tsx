import { BarChart3, ClipboardCheck, Settings2, Target } from 'lucide-react'
import type { AppView, Difficulty } from '../types'
import { difficultyProfiles } from '../data'
import { formatServerTime } from '../utils'

interface AppHeaderProps {
  now: number
  difficulty: Difficulty
  activeView: AppView
  onHome: () => void
  onViewChange: (view: AppView) => void
  onOpenSettings: () => void
}

export function AppHeader({ now, difficulty, activeView, onHome, onViewChange, onOpenSettings }: AppHeaderProps) {
  const clock = formatServerTime(now)
  const [date, time] = clock.split(' ')
  const [clockMain, milliseconds] = time.split('.')

  return (
    <header className="app-header">
      <button className="brand" type="button" onClick={onHome} aria-label="티켓랩 홈">
        <span className="brand-mark"><span /></span>
        <span>티켓랩</span>
      </button>
      <nav className="main-nav" aria-label="주 메뉴">
        <button className={activeView === 'training' ? 'active' : ''} type="button" onClick={() => onViewChange('training')}>
          <Target size={18} /> 예매 연습
        </button>
        <button className={activeView === 'workshop' ? 'active' : ''} type="button" onClick={() => onViewChange('workshop')}>
          <ClipboardCheck size={18} /> 공방 신청
        </button>
        <button className={activeView === 'records' ? 'active' : ''} type="button" onClick={() => onViewChange('records')}>
          <BarChart3 size={18} /> 훈련 기록
        </button>
        <button type="button" onClick={onOpenSettings}>
          <Settings2 size={18} /> 설정
        </button>
      </nav>
      <div className="header-status">
        <div className="server-clock" aria-label={`서버 시간 ${clock}`}>
          <span>SERVER TIME · {date}</span>
          <strong>{clockMain}<em>.{milliseconds}</em></strong>
        </div>
        <span className="status-divider" />
        <div className="connection"><i /> 연결 안정</div>
        <span className={`difficulty-tag difficulty-${difficulty}`}>{activeView === 'workshop' ? '공방' : activeView === 'records' ? '기록' : difficultyProfiles[difficulty].label}</span>
      </div>
    </header>
  )
}

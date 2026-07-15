import { CalendarClock, ClipboardCheck, History, MousePointerClick, ShieldCheck } from 'lucide-react'
import { toLocalDateTimeInput } from '../workshopRules'

interface Props {
  targetAt: number
  earlyClicks: number
  onTargetChange: (timestamp: number) => void
  onQuickSet: (delayMs: number) => void
  onApply: () => void
  onViewRecords: () => void
}

function formatPreciseTime(timestamp: number) {
  const date = new Date(timestamp)
  const milliseconds = String(date.getMilliseconds()).padStart(3, '0')
  return `${date.toLocaleDateString('ko-KR')} ${date.toLocaleTimeString('ko-KR', { hour12: false })}.${milliseconds}`
}

export function WorkshopPracticeScreen({ targetAt, earlyClicks, onTargetChange, onQuickSet, onApply, onViewRecords }: Props) {
  const changeTarget = (value: string) => {
    const timestamp = new Date(value).getTime()
    if (Number.isFinite(timestamp)) onTargetChange(timestamp)
  }

  return (
    <main className="screen workshop-screen">
      <div className="workshop-heading">
        <div>
          <span className="section-index">WORKSHOP APPLICATION PRACTICE</span>
          <h1>공방 신청 연습</h1>
          <p>목표 시각 전후의 클릭을 밀리초 단위로 확인합니다.</p>
        </div>
        <button className="secondary-button" type="button" onClick={onViewRecords}><History size={16} /> 공방 기록 보기</button>
      </div>

      <section className="workshop-layout">
        <div className="workshop-main">
          <div className="workshop-setting-card">
            <div className="workshop-card-title">
              <span><CalendarClock /></span>
              <div><small>STEP 01</small><h2>신청 오픈 시각 설정</h2></div>
            </div>
            <label className="workshop-time-field">
              <span>목표 시각</span>
              <input
                aria-label="공방 신청 목표 시각"
                type="datetime-local"
                step="0.001"
                value={toLocalDateTimeInput(targetAt)}
                onChange={(event) => changeTarget(event.target.value)}
              />
            </label>
            <div className="workshop-quick-times" aria-label="빠른 목표 시각 설정">
              {[3000, 5000, 10000].map((delay) => (
                <button key={delay} type="button" onClick={() => onQuickSet(delay)}>현재 +{delay / 1000}초</button>
              ))}
            </div>
          </div>

          <div className="workshop-apply-card">
            <span className="section-index">STEP 02 · MANUAL CLICK</span>
            <h2>신청 버튼을 직접 클릭하세요.</h2>
            <p>목표 시각은 아래에 고정 표시됩니다. 버튼에는 카운트다운이 표시되지 않습니다.</p>
            <div className="workshop-target-time">
              <span>APPLICATION OPENS AT</span>
              <strong>{formatPreciseTime(targetAt)}</strong>
            </div>
            <button className="primary-button workshop-apply-button" type="button" onClick={onApply}>
              <MousePointerClick /> 신청하기
            </button>
            <small className="workshop-early-count">이번 연습의 조기 클릭 <strong>{earlyClicks}회</strong></small>
          </div>
        </div>

        <aside className="workshop-aside">
          <div className="workshop-aside-icon"><ClipboardCheck /></div>
          <span className="section-index">PRACTICE GUIDE</span>
          <h2>공방 신청 판정 방식</h2>
          <ul>
            <li><i />목표 시각 전 클릭은 신청되지 않고 경고 팝업이 표시됩니다.</li>
            <li><i />목표 시각부터 클릭이 유효하며 지연시간을 밀리초로 기록합니다.</li>
            <li><i />조기 클릭 횟수도 최종 공방 기록에 함께 저장됩니다.</li>
          </ul>
          <div className="workshop-storage-note"><ShieldCheck /><p><strong>독립 기록 저장</strong><span>공방 기록은 티켓팅 기록과 분리되어 이 브라우저에만 저장됩니다.</span></p></div>
        </aside>
      </section>
    </main>
  )
}

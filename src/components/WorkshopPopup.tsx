import { ClockAlert, MousePointerClick, RotateCcw } from 'lucide-react'

export type WorkshopPopupState =
  | { type: 'early'; targetAt: number; remainingMs: number; earlyClicks: number }
  | { type: 'result'; targetAt: number; clickedAt: number; offsetMs: number; earlyClicks: number }

interface Props {
  popup: WorkshopPopupState
  onConfirm: () => void
}

function formatTime(timestamp: number) {
  const date = new Date(timestamp)
  const milliseconds = String(date.getMilliseconds()).padStart(3, '0')
  return `${date.toLocaleTimeString('ko-KR', { hour12: false })}.${milliseconds}`
}

export function WorkshopPopup({ popup, onConfirm }: Props) {
  const isEarly = popup.type === 'early'
  return (
    <div className="training-popup-backdrop">
      <section className="training-popup workshop-popup" role="alertdialog" aria-modal="true" aria-labelledby="workshop-popup-title">
        <div className={`training-popup-icon ${isEarly ? 'timeout' : 'workshop-success'}`} aria-hidden="true">
          {isEarly ? <ClockAlert /> : <MousePointerClick />}
        </div>
        <span className="section-index">{isEarly ? 'TOO EARLY' : 'CLICK RECORDED'}</span>
        <h2 id="workshop-popup-title">{isEarly ? '아직 시간이 안되었습니다.' : '신청 클릭이 기록되었습니다.'}</h2>
        {isEarly ? (
          <>
            <p>설정한 신청 시각보다 먼저 클릭했습니다.<br />팝업을 닫고 목표 시각에 다시 눌러 주세요.</p>
            <div className="training-popup-number timeout">
              <span>오픈까지 남은 시간</span>
              <strong>{popup.remainingMs.toLocaleString('ko-KR')}ms</strong>
              <small>목표 {formatTime(popup.targetAt)} · 조기 클릭 {popup.earlyClicks}회</small>
            </div>
          </>
        ) : (
          <>
            <p>목표 시각을 기준으로 신청 버튼을 누른 시점입니다.<br />결과는 공방 신청 기록에 따로 저장되었습니다.</p>
            <div className="training-popup-number workshop-result-number">
              <span>목표 시각 이후 클릭</span>
              <strong>+{popup.offsetMs.toLocaleString('ko-KR')}ms</strong>
              <small>목표 {formatTime(popup.targetAt)} · 클릭 {formatTime(popup.clickedAt)}</small>
            </div>
          </>
        )}
        <button className="primary-button training-popup-action" type="button" onClick={onConfirm} autoFocus>
          {isEarly ? '확인하고 다시 시도' : '다시 연습'} <RotateCcw />
        </button>
      </section>
    </div>
  )
}

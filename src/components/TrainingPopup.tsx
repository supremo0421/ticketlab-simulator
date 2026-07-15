import { CircleX, Clock3, MousePointer2, RotateCcw, TriangleAlert } from 'lucide-react'
import { QUEUE_FAILURE_THRESHOLD } from '../trainingRules'

export type TrainingPopupState =
  | { type: 'queue-failure'; position: number }
  | { type: 'captcha-timeout'; timeLimit: number }
  | { type: 'seat-unavailable'; seat: string }

interface Props {
  popup: TrainingPopupState
  onConfirm: () => void
}

export function TrainingPopup({ popup, onConfirm }: Props) {
  const queueFailed = popup.type === 'queue-failure'
  const seatUnavailable = popup.type === 'seat-unavailable'
  const titleId = `training-popup-${popup.type}`

  return (
    <div className="training-popup-backdrop">
      <section className="training-popup" role="alertdialog" aria-modal="true" aria-labelledby={titleId}>
        <div className={`training-popup-icon ${popup.type === 'captcha-timeout' ? 'timeout' : 'failed'}`} aria-hidden="true">
          {queueFailed ? <TriangleAlert /> : seatUnavailable ? <CircleX /> : <Clock3 />}
        </div>
        <span className="section-index">{queueFailed ? 'QUEUE FAILED' : seatUnavailable ? 'SEAT CONFLICT' : 'TIME OUT'}</span>
        <h2 id={titleId}>{queueFailed ? '대기열 진입에 실패했습니다.' : seatUnavailable ? '이미 선택된 좌석입니다.' : '보안문자 입력 시간이 초과됐습니다.'}</h2>
        {queueFailed ? (
          <>
            <p>배정된 대기번호가 기준 번호 이상입니다.<br />이번 예매는 실패 처리됩니다.</p>
            <div className="training-popup-number">
              <span>배정 번호</span>
              <strong>{popup.position.toLocaleString('ko-KR')}번</strong>
              <small>실패 기준 {QUEUE_FAILURE_THRESHOLD.toLocaleString('ko-KR')}번 이상</small>
            </div>
          </>
        ) : seatUnavailable ? (
          <>
            <p>다른 사용자가 먼저 좌석을 선택했습니다.<br />팝업을 닫고 다른 좌석을 선택해 주세요.</p>
            <div className="training-popup-number seat-conflict">
              <span>선점된 좌석</span>
              <strong>{popup.seat}</strong>
              <small>현재 좌석은 더 이상 선택할 수 없습니다.</small>
            </div>
          </>
        ) : (
          <>
            <p>{popup.timeLimit}초 안에 입력을 완료하지 못했습니다.<br />확인하면 회차 선택 화면으로 돌아갑니다.</p>
            <div className="training-popup-number timeout">
              <span>입력 제한시간</span>
              <strong>{popup.timeLimit}초</strong>
              <small>선택 정보와 보안문자는 초기화됩니다.</small>
            </div>
          </>
        )}
        <button className="primary-button training-popup-action" type="button" onClick={onConfirm} autoFocus>
          {queueFailed ? '난이도 다시 선택' : seatUnavailable ? '다른 좌석 선택' : '회차 선택으로'}
          {seatUnavailable ? <MousePointer2 /> : <RotateCcw />}
        </button>
      </section>
    </div>
  )
}

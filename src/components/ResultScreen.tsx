import { ArrowRight, CheckCircle2, Clock3, Gauge, Hourglass, Keyboard, MapPin, MousePointerClick, RotateCcw, TicketCheck } from 'lucide-react'
import type { TrainingRecord } from '../types'
import { average, formatMetric } from '../utils'
import { difficultyProfiles, seatSections, shows } from '../data'

interface Props {
  record: TrainingRecord
  previous: TrainingRecord[]
  onRestart: () => void
  onViewRecords: () => void
}

function deltaLabel(current: number | null, historical: number | null) {
  if (current === null || historical === null) return '비교 데이터 없음'
  const delta = current - historical
  if (Math.abs(delta) < 20) return '이전 평균과 비슷함'
  return delta < 0 ? `${formatMetric(Math.abs(delta))} 더 빠름` : `${formatMetric(delta)} 더 느림`
}

export function ResultScreen({ record, previous, onRestart, onViewRecords }: Props) {
  const avgReaction = average(previous.map((item) => item.reactionMs))
  const avgSeat = average(previous.map((item) => item.seatSelectionMs))
  const show = shows.find((item) => item.id === record.showId) ?? shows[0]
  const section = seatSections.find((item) => item.id === record.selectedZone)
  const captchaMetrics = [
    ['표시 시각', record.captchaShownAt ? new Date(record.captchaShownAt).toLocaleTimeString('ko-KR', { hour12: false, fractionalSecondDigits: 3 }) : '사용 안 함'],
    ['첫 키 입력', formatMetric(record.captchaFirstKeyMs)],
    ['입력 완료', formatMetric(record.captchaInputCompleteMs)],
    ['정답 제출 총시간', formatMetric(record.captchaSolvedMs)],
    ['오답 / 새로고침', `${record.captchaWrongCount}회 / ${record.captchaRefreshCount}회`],
    ['타이핑 속도', record.typingCpm ? `${Math.round(record.typingCpm)} CPM` : '—'],
  ]
  return (
    <main className="screen result-screen">
      <section className="result-hero">
        <div className="success-mark"><CheckCircle2 /><i /></div>
        <span className="section-index">TRAINING COMPLETE</span>
        <h1>{record.success ? '예매 훈련에 성공했습니다.' : '이번 훈련은 종료되었습니다.'}</h1>
        <p>{difficultyProfiles[record.difficulty].label} 난이도 · {record.selectedSeat ?? '좌석 없음'} · 기록이 이 브라우저에 저장되었습니다.</p>
      </section>
      <section className="result-ticket">
        <div className="result-ticket-brand"><span>TICKET LAB PRACTICE</span><strong>티켓랩</strong></div>
        <div className="result-ticket-show"><small>{show.kind}</small><strong>{show.title}</strong><span><MapPin /> MIXXTOPIA</span></div>
        <div className="result-ticket-meta"><span>DATE<strong>{record.eventDate ?? '접속일'}</strong></span><span>TIME<strong>{record.eventTime ?? '다음 정각'}</strong></span><span>ZONE<strong>{section?.label ?? '좌석 구역'}</strong></span><span>SEAT<strong>{record.selectedSeat ?? '—'}</strong></span></div>
        <TicketCheck />
      </section>
      <section className="score-row">
        <div><Hourglass /><span>전체 소요시간<small>예매 클릭부터 완료까지</small></span><strong>{formatMetric(record.totalDurationMs ?? null)}</strong></div>
        <div><MousePointerClick /><span>클릭 반응시간<small>{deltaLabel(record.reactionMs, avgReaction)}</small></span><strong>{formatMetric(record.reactionMs)}</strong></div>
        <div><Clock3 /><span>좌석 선택시간<small>{deltaLabel(record.seatSelectionMs, avgSeat)}</small></span><strong>{formatMetric(record.seatSelectionMs)}</strong></div>
        <div><Gauge /><span>실수 횟수<small>오답 포함 총 실수</small></span><strong>{record.mistakes}<em>회</em></strong></div>
      </section>
      <section className="result-detail">
        <div className="captcha-result"><div className="result-title"><Keyboard /><span><h2>보안문자 분석</h2><p>문자 표시부터 정답 제출까지의 입력 지표입니다.</p></span></div><div className="metric-grid">{captchaMetrics.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><div className={`timeout-status ${record.timedOut ? 'failed' : ''}`}><i /> 제한시간 {record.timedOut ? '초과' : '내 완료'}<span>{record.timedOut ? '좌석이 자동 해제되었습니다.' : '전체 예매 흐름을 정상 완료했습니다.'}</span></div></div>
        <aside className="result-insight"><span>이번 훈련 인사이트</span><h2>{record.reactionMs !== null && record.reactionMs < 350 ? '오픈 반응이 매우 빨랐어요.' : '오픈 타이밍을 더 다듬어 보세요.'}</h2><p>{record.captchaWrongCount === 0 ? '보안문자는 한 번에 통과했습니다. 다음에는 한 단계 높은 난이도에 도전해 보세요.' : `보안문자 오답이 ${record.captchaWrongCount}회 있었습니다. 글자 형태를 먼저 훑고 입력하면 정확도가 좋아집니다.`}</p><button type="button" onClick={onViewRecords}>전체 기록 보기 <ArrowRight /></button></aside>
      </section>
      <div className="result-actions"><button className="secondary-button" type="button" onClick={onViewRecords}>훈련 기록 보기</button><button className="primary-button" type="button" onClick={onRestart}><RotateCcw /> 다시 훈련하기</button></div>
    </main>
  )
}

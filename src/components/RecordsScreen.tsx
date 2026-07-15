import { BarChart3, Clock3, ClipboardCheck, MousePointerClick, Target, Trash2, Trophy } from 'lucide-react'
import type { RecordView, TrainingRecord, WorkshopRecord } from '../types'
import { average, formatMetric } from '../utils'
import { difficultyProfiles } from '../data'

interface Props {
  records: TrainingRecord[]
  workshopRecords: WorkshopRecord[]
  activeRecordView: RecordView
  onRecordViewChange: (view: RecordView) => void
  onClearTicketing: () => void
  onClearWorkshop: () => void
  onStartTicketing: () => void
  onStartWorkshop: () => void
}

function formatPreciseTime(timestamp: number) {
  const date = new Date(timestamp)
  const milliseconds = String(date.getMilliseconds()).padStart(3, '0')
  return `${date.toLocaleTimeString('ko-KR', { hour12: false })}.${milliseconds}`
}

export function RecordsScreen({ records, workshopRecords, activeRecordView, onRecordViewChange, onClearTicketing, onClearWorkshop, onStartTicketing, onStartWorkshop }: Props) {
  const showingWorkshop = activeRecordView === 'workshop'
  const successRate = records.length ? Math.round((records.filter((record) => record.success).length / records.length) * 100) : 0
  const avgReaction = average(records.map((record) => record.reactionMs))
  const bestReaction = records.reduce<number | null>((best, record) => record.reactionMs !== null && (best === null || record.reactionMs < best) ? record.reactionMs : best, null)
  const avgWorkshopOffset = average(workshopRecords.map((record) => record.offsetMs))
  const bestWorkshopOffset = workshopRecords.reduce<number | null>((best, record) => best === null || record.offsetMs < best ? record.offsetMs : best, null)
  const totalEarlyClicks = workshopRecords.reduce((total, record) => total + record.earlyClicks, 0)
  const currentCount = showingWorkshop ? workshopRecords.length : records.length

  return (
    <main className="screen records-screen">
      <div className="records-head">
        <div><span className="section-index">LOCAL TRAINING LOG</span><h1>훈련 기록</h1><p>티켓팅과 공방 신청 기록은 서로 분리되어 최근 50회까지 저장됩니다.</p></div>
        <div>
          <button className="secondary-button" type="button" onClick={showingWorkshop ? onClearWorkshop : onClearTicketing} disabled={!currentCount}><Trash2 /> 기록 지우기</button>
          <button className="primary-button" type="button" onClick={showingWorkshop ? onStartWorkshop : onStartTicketing}>{showingWorkshop ? '새 공방 연습' : '새 예매 훈련'}</button>
        </div>
      </div>

      <div className="records-type-tabs" role="tablist" aria-label="훈련 기록 종류">
        <button className={showingWorkshop ? '' : 'active'} type="button" role="tab" aria-selected={!showingWorkshop} onClick={() => onRecordViewChange('ticketing')}><Target /> 티켓팅 기록 <strong>{records.length}</strong></button>
        <button className={showingWorkshop ? 'active' : ''} type="button" role="tab" aria-selected={showingWorkshop} onClick={() => onRecordViewChange('workshop')}><ClipboardCheck /> 공방 신청 기록 <strong>{workshopRecords.length}</strong></button>
      </div>

      {showingWorkshop ? (
        <>
          <section className="records-summary">
            <div><BarChart3 /><span>완료 연습<strong>{workshopRecords.length}<small>회</small></strong></span></div>
            <div><Trophy /><span>최고 기록<strong>{bestWorkshopOffset === null ? '—' : `+${Math.round(bestWorkshopOffset)}ms`}</strong></span></div>
            <div><Clock3 /><span>평균 지연<strong>{avgWorkshopOffset === null ? '—' : `+${Math.round(avgWorkshopOffset)}ms`}</strong></span></div>
            <div><MousePointerClick /><span>조기 클릭<strong>{totalEarlyClicks}<small>회</small></strong></span></div>
          </section>
          {workshopRecords.length ? (
            <div className="records-table-wrap"><table className="records-table workshop-records-table"><thead><tr><th>연습 일시</th><th>목표 시각</th><th>클릭 시각</th><th>판정</th><th>클릭 지연</th><th>조기 클릭</th></tr></thead><tbody>{workshopRecords.map((record) => <tr key={record.id}><td>{new Date(record.createdAt).toLocaleString('ko-KR')}</td><td>{formatPreciseTime(record.targetAt)}</td><td>{formatPreciseTime(record.clickedAt)}</td><td><span className="success">신청 완료</span></td><td><strong className="workshop-offset">+{record.offsetMs.toLocaleString('ko-KR')}ms</strong></td><td>{record.earlyClicks}회</td></tr>)}</tbody></table></div>
          ) : <div className="records-empty"><ClipboardCheck /><h2>아직 공방 신청 기록이 없습니다.</h2><p>목표 시각에 신청 버튼을 클릭하면 밀리초 기록을 따로 확인할 수 있습니다.</p><button className="primary-button" type="button" onClick={onStartWorkshop}>첫 공방 연습 시작</button></div>}
        </>
      ) : (
        <>
          <section className="records-summary"><div><BarChart3 /><span>전체 훈련<strong>{records.length}<small>회</small></strong></span></div><div><Trophy /><span>성공률<strong>{successRate}<small>%</small></strong></span></div><div><Clock3 /><span>평균 반응<strong>{formatMetric(avgReaction)}</strong></span></div><div><MousePointerClick /><span>최고 반응<strong>{formatMetric(bestReaction)}</strong></span></div></section>
          {records.length ? (
            <div className="records-table-wrap"><table className="records-table"><thead><tr><th>일시</th><th>난이도</th><th>결과</th><th>전체 소요</th><th>클릭 반응</th><th>좌석 선택</th><th>보안문자</th><th>오답</th><th>CPM</th></tr></thead><tbody>{records.map((record) => <tr key={record.id}><td>{new Date(record.createdAt).toLocaleString('ko-KR')}</td><td>{difficultyProfiles[record.difficulty].label}</td><td><span className={record.success ? 'success' : 'failure'}>{record.success ? '성공' : '실패'}</span></td><td>{formatMetric(record.totalDurationMs ?? null)}</td><td>{formatMetric(record.reactionMs)}</td><td>{formatMetric(record.seatSelectionMs)}</td><td>{record.captchaEnabled ? formatMetric(record.captchaSolvedMs) : '사용 안 함'}</td><td>{record.captchaWrongCount}회</td><td>{record.typingCpm ? Math.round(record.typingCpm) : '—'}</td></tr>)}</tbody></table></div>
          ) : <div className="records-empty"><BarChart3 /><h2>아직 티켓팅 훈련 기록이 없습니다.</h2><p>첫 예매 훈련을 완료하면 반응시간과 입력 지표를 비교할 수 있습니다.</p><button className="primary-button" type="button" onClick={onStartTicketing}>첫 예매 훈련 시작</button></div>}
        </>
      )}
    </main>
  )
}

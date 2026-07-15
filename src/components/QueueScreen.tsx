import { Activity, Gauge, Users } from 'lucide-react'

interface Props {
  queuePosition: number
  queueStart: number
}

export function QueueScreen({ queuePosition, queueStart }: Props) {
  const progress = queueStart ? Math.max(0, Math.min(100, ((queueStart - queuePosition) / queueStart) * 100)) : 0
  return (
    <main className="screen queue-screen">
      <section className="queue-focus">
        <div className="queue-orbit" aria-hidden="true"><span /><i /><b /></div>
        <span className="section-index">VIRTUAL QUEUE</span>
        <h1>접속 순서를 기다리고 있습니다.</h1>
        <p>화면을 닫거나 새로고침하지 마세요. 대기열은 실제 서버와 연결되지 않습니다.</p>
        <div className="queue-number"><span>현재 대기번호</span><strong>{queuePosition.toLocaleString('ko-KR')}</strong><small>번</small></div>
        <div className="queue-progress"><i style={{ width: `${progress}%` }} /><span style={{ left: `${progress}%` }} /></div>
        <div className="queue-meta">
          <span><Users /> 시작 번호<strong>{queueStart.toLocaleString('ko-KR')}번</strong></span>
          <span><Gauge /> 진행률<strong>{Math.floor(progress)}%</strong></span>
          <span><Activity /> 처리 상태<strong>정상</strong></span>
        </div>
      </section>
    </main>
  )
}

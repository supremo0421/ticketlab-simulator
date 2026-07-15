interface Props {
  openAt: number
  now: number
}

export function StatusTimeline({ openAt, now }: Props) {
  const delta = (now - openAt) / 1000
  const percent = Math.max(0, Math.min(100, ((delta + 10) / 20) * 100))
  const marks = [-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10]
  return (
    <div className="timing-ruler" aria-hidden="true">
      <span className="ruler-label">오픈 기준</span>
      <div className="ruler-track">
        {marks.map((mark) => <span key={mark} style={{ left: `${((mark + 10) / 20) * 100}%` }}>{mark === 0 ? 'OPEN' : mark > 0 ? `+${mark}` : mark}</span>)}
        <i className="ruler-cursor" style={{ left: `${percent}%` }} />
      </div>
    </div>
  )
}

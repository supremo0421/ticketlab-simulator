import { Check } from 'lucide-react'
import { progressSteps } from '../data'
import type { FlowStep } from '../types'

const stepMap: Record<FlowStep, number> = {
  performance: 0,
  waiting: 1,
  queue: 2,
  schedule: 3,
  captcha: 4,
  zone: 5,
  seats: 6,
  result: 7,
}

export function ProgressRail({ current }: { current: FlowStep }) {
  const currentIndex = stepMap[current]
  return (
    <div className="progress-rail" aria-label="예매 진행 단계">
      {progressSteps.map((step, index) => {
        const completed = index < currentIndex
        const active = index === currentIndex
        return (
          <div className={`progress-step ${completed ? 'completed' : ''} ${active ? 'active' : ''}`} key={step.id} aria-current={active ? 'step' : undefined}>
            <span className="progress-node">{completed ? <Check size={14} strokeWidth={3} /> : index + 1}</span>
            <span className="progress-label">{step.label}</span>
            {index < progressSteps.length - 1 ? <span className="progress-line" /> : null}
          </div>
        )
      })}
    </div>
  )
}

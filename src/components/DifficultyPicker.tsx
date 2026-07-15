import { difficultyOrder, difficultyProfiles } from '../data'
import type { Difficulty } from '../types'

interface Props {
  value: Difficulty
  onChange: (value: Difficulty) => void
  compact?: boolean
}

export function DifficultyPicker({ value, onChange, compact = false }: Props) {
  return (
    <div className={`difficulty-picker ${compact ? 'compact' : ''}`}>
      {difficultyOrder.map((key, index) => {
        const profile = difficultyProfiles[key]
        return (
          <button key={key} className={value === key ? 'selected' : ''} type="button" onClick={() => onChange(key)}>
            <span className="level-bars" aria-hidden="true">{Array.from({ length: 4 }, (_, bar) => <i key={bar} className={bar <= index ? 'filled' : ''} />)}</span>
            <strong>{profile.label}</strong>
            {compact ? null : <small>{profile.description}</small>}
          </button>
        )
      })}
    </div>
  )
}

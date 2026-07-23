import { SKILLS } from '../data.js'
import { IconArrow, IconBack, IconCheck } from '../icons.jsx'

export default function SkillsSelect({ value, onChange, onBack, onNext }) {
  function toggle(id) {
    onChange(value.includes(id) ? value.filter((s) => s !== id) : [...value, id])
  }

  return (
    <div className="card wide">
      <p className="eyebrow">Your skills</p>
      <h1 className="title">What do you want to focus on?</h1>
      <p className="subtitle">
        Select one or more skills. <span className="chip-count">{value.length} selected</span>
      </p>

      <div className="option-grid skills">
        {SKILLS.map((s) => {
          const selected = value.includes(s.id)
          return (
            <button
              key={s.id} type="button"
              className={`option ${selected ? 'selected' : ''}`}
              onClick={() => toggle(s.id)}
              aria-pressed={selected}
            >
              <span className="check"><IconCheck /></span>
              <span className="emoji">{s.emoji}</span>
              <span className="opt-title">{s.label}</span>
            </button>
          )
        })}
      </div>

      <div className="actions">
        <button className="btn btn-ghost" onClick={onBack}><IconBack /> Back</button>
        <button className="btn btn-primary" disabled={value.length === 0} onClick={onNext}>
          Next <IconArrow />
        </button>
      </div>
    </div>
  )
}

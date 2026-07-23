import { ROLES } from '../data.js'
import { IconArrow, IconCheck } from '../icons.jsx'

export default function RoleSelect({ value, onChange, onNext }) {
  return (
    <div className="card wide">
      <p className="eyebrow">Your role</p>
      <h1 className="title">What best describes you?</h1>
      <p className="subtitle">Pick the role that fits you best. This shapes what we recommend.</p>

      <div className="option-grid roles">
        {ROLES.map((r) => {
          const selected = value === r.id
          return (
            <button
              key={r.id} type="button"
              className={`option ${selected ? 'selected' : ''}`}
              onClick={() => onChange(r.id)}
              aria-pressed={selected}
            >
              <span className="check"><IconCheck /></span>
              <span className="emoji">{r.emoji}</span>
              <span>
                <span className="opt-title">{r.title}</span>
                <span className="opt-desc">{r.desc}</span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="actions end">
        <button
          className="btn btn-primary"
          disabled={!value}
          onClick={onNext}
        >
          Next <IconArrow />
        </button>
      </div>
    </div>
  )
}

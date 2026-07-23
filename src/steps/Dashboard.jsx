import { ROLES, SKILLS } from '../data.js'

export default function Dashboard({ account, role, skills, profile }) {
  const roleObj = ROLES.find((r) => r.id === role)
  const skillObjs = SKILLS.filter((s) => skills.includes(s.id))
  const name = account?.fullName || 'there'
  const first = name.split(' ')[0]
  const initials = name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="dash">
      <div className="dash-hero">
        <div className="dash-avatar">{initials}</div>
        <div>
          <h1>Welcome aboard, {first} 👋</h1>
          <p>Your basic profile is complete. Here's your miCoach at a glance.</p>
        </div>
      </div>

      <div className="dash-grid">
        <div className="tile">
          <h3>Your role</h3>
          <div className="big">{roleObj ? `${roleObj.emoji} ${roleObj.title}` : '—'}</div>
        </div>

        <div className="tile">
          <h3>Skills · {skillObjs.length}</h3>
          <div className="tag-row">
            {skillObjs.length
              ? skillObjs.map((s) => <span className="tag" key={s.id}>{s.emoji} {s.label}</span>)
              : <span className="opt-desc">No skills selected</span>}
          </div>
        </div>

        <div className="tile">
          <h3>Contact</h3>
          <div className="kv"><span>Email</span><span>{account?.email || '—'}</span></div>
          <div className="kv"><span>Location</span><span>{profile ? `${profile.city}, ${profile.country}` : '—'}</span></div>
          <div className="kv"><span>Phone</span><span>{profile?.phone || '—'}</span></div>
          <div className="kv"><span>LinkedIn</span><span>{profile?.linkedin ? 'Linked ✓' : '—'}</span></div>
        </div>

        {profile?.about && (
          <div className="tile" style={{ gridColumn: '1 / -1' }}>
            <h3>About me</h3>
            <p style={{ margin: 0, lineHeight: 1.6, color: 'var(--text-dim)' }}>{profile.about}</p>
          </div>
        )}
      </div>

      <div className="dash-foot">
        <p className="opt-desc">🎯 You're ready to start your first coaching session.</p>
      </div>
    </div>
  )
}

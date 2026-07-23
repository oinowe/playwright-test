import { useState } from 'react'
import { IconLogo } from './icons.jsx'
import SignUp from './steps/SignUp.jsx'
import Welcome from './steps/Welcome.jsx'
import RoleSelect from './steps/RoleSelect.jsx'
import SkillsSelect from './steps/SkillsSelect.jsx'
import ProfileForm from './steps/ProfileForm.jsx'
import Dashboard from './steps/Dashboard.jsx'

// Linear onboarding state machine (front-end mock, no back-end).
const STEPS = ['signup', 'welcome', 'role', 'skills', 'profile', 'dashboard']

// Steps that show the progress stepper, in order.
const PROGRESS = [
  { key: 'role', label: 'Choose your role' },
  { key: 'skills', label: 'Pick your skills' },
  { key: 'profile', label: 'Complete your profile' },
]

export default function App() {
  const [step, setStep] = useState('signup')
  const [account, setAccount] = useState(null) // { fullName, email }
  const [role, setRole] = useState(null)
  const [skills, setSkills] = useState([])
  const [profile, setProfile] = useState(null)

  const go = (next) => setStep(next)

  const progressIndex = PROGRESS.findIndex((p) => p.key === step)
  const showStepper = progressIndex !== -1

  return (
    <div className="app">
      <header className="brand-bar">
        <div className="brand-logo"><IconLogo /></div>
        <div className="brand-name">mi<span>Coach</span></div>
      </header>

      {step === 'dashboard' ? (
        <Dashboard
          account={account}
          role={role}
          skills={skills}
          profile={profile}
        />
      ) : (
        <div className="stage">
          {showStepper && (
            <>
              <div className="stepper" aria-hidden="true">
                {PROGRESS.map((p, i) => (
                  <div className="dot" key={p.key}>
                    <span
                      className="fill"
                      style={{ transform: `scaleX(${i <= progressIndex ? 1 : 0})` }}
                    />
                  </div>
                ))}
              </div>
              <p className="step-label">
                Step {progressIndex + 1} of {PROGRESS.length} · {PROGRESS[progressIndex].label}
              </p>
            </>
          )}

          {step === 'signup' && (
            <SignUp
              onSubmit={(acc) => { setAccount(acc); go('welcome') }}
            />
          )}
          {step === 'welcome' && (
            <Welcome name={account?.fullName} onStart={() => go('role')} />
          )}
          {step === 'role' && (
            <RoleSelect
              value={role}
              onChange={setRole}
              onNext={() => go('skills')}
            />
          )}
          {step === 'skills' && (
            <SkillsSelect
              value={skills}
              onChange={setSkills}
              onBack={() => go('role')}
              onNext={() => go('profile')}
            />
          )}
          {step === 'profile' && (
            <ProfileForm
              value={profile}
              onBack={() => go('skills')}
              onComplete={(data) => { setProfile(data); go('dashboard') }}
            />
          )}
        </div>
      )}
    </div>
  )
}

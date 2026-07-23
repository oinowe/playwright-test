import { useState } from 'react'
import { IconArrow, IconWarn } from '../icons.jsx'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function SignUp({ onSubmit }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState(false)

  function validate() {
    const e = {}
    if (!fullName.trim()) e.fullName = 'Please enter your full name.'
    if (!email.trim()) e.email = 'Please enter your email.'
    else if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address.'
    if (!password) e.password = 'Please choose a password.'
    else if (password.length < 8) e.password = 'Password must be at least 8 characters.'
    return e
  }

  function handleSubmit(ev) {
    ev.preventDefault()
    setTouched(true)
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length === 0) {
      // Mock "account created" — hand off to the Welcome page.
      onSubmit({ fullName: fullName.trim(), email: email.trim() })
    }
  }

  const err = (k) => touched && errors[k]

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <p className="eyebrow">Create account</p>
      <h1 className="title">Join miCoach</h1>
      <p className="subtitle">Start your coaching journey in a couple of minutes.</p>

      <div className="field">
        <label htmlFor="fullName">Full name</label>
        <input
          id="fullName" className={`input ${err('fullName') ? 'invalid' : ''}`}
          type="text" placeholder="Ada Lovelace" autoComplete="name"
          value={fullName} onChange={(e) => setFullName(e.target.value)}
        />
        {err('fullName') && <div className="field-error"><IconWarn />{errors.fullName}</div>}
      </div>

      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email" className={`input ${err('email') ? 'invalid' : ''}`}
          type="email" placeholder="you@example.com" autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)}
        />
        {err('email') && <div className="field-error"><IconWarn />{errors.email}</div>}
      </div>

      <div className="field">
        <label htmlFor="password">Password</label>
        <input
          id="password" className={`input ${err('password') ? 'invalid' : ''}`}
          type="password" placeholder="At least 8 characters" autoComplete="new-password"
          value={password} onChange={(e) => setPassword(e.target.value)}
        />
        {err('password') && <div className="field-error"><IconWarn />{errors.password}</div>}
      </div>

      <button type="submit" className="btn btn-primary btn-block btn-lg">
        Create account <IconArrow />
      </button>

      <p className="form-foot">Already have an account? <a href="#" onClick={(e) => e.preventDefault()}>Log in</a></p>
    </form>
  )
}

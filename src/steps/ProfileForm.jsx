import { useState } from 'react'
import { COUNTRIES } from '../data.js'
import { IconArrow, IconBack, IconWarn } from '../icons.jsx'
import ConfirmModal from './ConfirmModal.jsx'

const LINKEDIN_RE = /^(https?:\/\/)?([\w-]+\.)?linkedin\.com\/.+/i

export default function ProfileForm({ value, onBack, onComplete }) {
  const [country, setCountry] = useState(value?.country || '')
  const [city, setCity] = useState(value?.city || '')
  const [phone, setPhone] = useState(value?.phone || '')
  const [linkedin, setLinkedin] = useState(value?.linkedin || '')
  const [about, setAbout] = useState(value?.about || '')
  const [errors, setErrors] = useState({})
  const [showConfirm, setShowConfirm] = useState(false)

  const cities = country ? COUNTRIES[country] : []

  function validate() {
    const e = {}
    // Mandatory fields.
    if (!country) e.country = 'Country is required.'
    if (!city) e.city = 'City is required.'
    // Optional field format checks (only when provided).
    if (linkedin.trim() && !LINKEDIN_RE.test(linkedin.trim())) {
      e.linkedin = 'Enter a valid LinkedIn URL.'
    }
    return e
  }

  function handleNext() {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length === 0) {
      setShowConfirm(true)
    }
  }

  function handleDone() {
    onComplete({
      country, city,
      phone: phone.trim(),
      linkedin: linkedin.trim(),
      about: about.trim(),
    })
  }

  return (
    <>
      <div className="card wide">
        <p className="eyebrow">Almost there</p>
        <h1 className="title">Complete your profile</h1>
        <p className="subtitle">Tell us a little about you. Fields marked optional can be skipped.</p>

        <div className="two-col">
          <div className="field">
            <label htmlFor="country">Country</label>
            <select
              id="country" className={`select ${errors.country ? 'invalid' : ''}`}
              value={country}
              onChange={(e) => { setCountry(e.target.value); setCity('') }}
            >
              <option value="" disabled>Select country</option>
              {Object.keys(COUNTRIES).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.country && <div className="field-error"><IconWarn />{errors.country}</div>}
          </div>

          <div className="field">
            <label htmlFor="city">City</label>
            <select
              id="city" className={`select ${errors.city ? 'invalid' : ''}`}
              value={city} disabled={!country}
              onChange={(e) => setCity(e.target.value)}
            >
              <option value="" disabled>{country ? 'Select city' : 'Select country first'}</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.city && <div className="field-error"><IconWarn />{errors.city}</div>}
          </div>
        </div>

        <div className="field">
          <label htmlFor="phone">Phone number <span className="opt">· optional</span></label>
          <input
            id="phone" className="input" type="tel" placeholder="+1 555 123 4567"
            value={phone} onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="linkedin">LinkedIn URL <span className="opt">· optional</span></label>
          <input
            id="linkedin" className={`input ${errors.linkedin ? 'invalid' : ''}`}
            type="url" placeholder="https://linkedin.com/in/you"
            value={linkedin} onChange={(e) => setLinkedin(e.target.value)}
          />
          {errors.linkedin && <div className="field-error"><IconWarn />{errors.linkedin}</div>}
        </div>

        <div className="field">
          <label htmlFor="about">About me <span className="opt">· optional</span></label>
          <textarea
            id="about" className="input" placeholder="A sentence or two about your goals…"
            value={about} onChange={(e) => setAbout(e.target.value)}
          />
        </div>

        <div className="actions">
          <button className="btn btn-ghost" onClick={onBack}><IconBack /> Back</button>
          <button className="btn btn-primary" onClick={handleNext}>Next <IconArrow /></button>
        </div>
      </div>

      {showConfirm && <ConfirmModal onDone={handleDone} />}
    </>
  )
}

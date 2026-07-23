import { IconArrow, IconSpark } from '../icons.jsx'

export default function Welcome({ name, onStart }) {
  const first = name ? name.split(' ')[0] : 'there'
  return (
    <div className="card welcome">
      <div className="hero-badge"><IconSpark /></div>
      <p className="confetti">🎉</p>
      <p className="eyebrow">Account created</p>
      <h1 className="title">Welcome to miCoach, {first}!</h1>
      <p className="subtitle">
        You're all signed up. Let's set up your profile so we can tailor
        your coaching experience — it only takes a minute.
      </p>
      <button className="btn btn-primary btn-block btn-lg" onClick={onStart}>
        Start <IconArrow />
      </button>
    </div>
  )
}

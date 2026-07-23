import { IconTick } from '../icons.jsx'

export default function ConfirmModal({ onDone }) {
  return (
    <div className="modal-scrim" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="modal">
        <div className="tick"><IconTick /></div>
        <h2 id="confirm-title">You are all set!</h2>
        <p>You have completed your basic profile information.</p>
        <button className="btn btn-primary btn-block btn-lg" onClick={onDone} autoFocus>
          Done
        </button>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../TopBar.jsx'

const Chk = ({ label, name }) => (
  <label className="chk"><input type="checkbox" name={name} /><span>{label}</span></label>)

function Upload({ label, hint }) {
  const [file, setFile] = useState(null)
  return (
    <div className="fld"><label>{label}</label>
      <label className={'up' + (file ? ' ok' : '')}>{file ? '✓ ' + file.slice(0, 22) : hint}
        <input type="file" accept="image/*,.pdf" required onChange={e => setFile(e.target.files[0]?.name || null)} /></label></div>)
}

export default function PartnerDriver() {
  const [done, setDone] = useState(false)
  const submit = e => {
    e.preventDefault()
    if (!e.target.querySelectorAll('input[name=lang]:checked').length) { alert('Pick at least one language 🗣'); return }
    localStorage.setItem('kg-partner-driver', JSON.stringify({ at: new Date().toISOString(), status: 'submitted' }))
    setDone(true); scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <div className="pg-dir">
      <div className="topbar solid">
        <Link className="logo" to="/"><Logo />Kodai<b>Guide</b></Link>
        <Link to="/drivers" style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>✕ Back to drivers</Link>
      </div>
      <div className="formwrap">
        <div className="hero tight" style={{ padding: '36px 0 8px' }}>
          <small>Drive with KodaiGuide</small>
          <h1>You know every bend.<br /><em>Get paid for it.</em></h1>
          <p>Travellers hire you to drive <b>their own car</b> on the ghat roads. Fixed day rates you set, no commission on tips, and a verified badge that brings repeat bookings.</p>
          <div className="steps"><span><b>₹1,500–2,500</b>/day typical</span><span><b>You choose</b> your days</span><span><b>Verified badge</b> after checks</span></div>
        </div>
        <form onSubmit={submit}>
          <div className="box">
            <h2><i>👤</i>About you</h2>
            <div className="grid2">
              <div className="fld"><label>Full name *</label><input required placeholder="As on your licence" /></div>
              <div className="fld"><label>Phone *</label><input type="tel" required placeholder="+91 …" /></div>
              <div className="fld"><label>Years of driving experience *</label><input type="number" min="3" max="50" required placeholder="8" /></div>
              <div className="fld"><label>Preferred pickup point *</label>
                <select required defaultValue=""><option value="" disabled>Choose…</option>
                  {['Bus Stand', 'Lake View', 'Seven Roads junction', 'Vattakanal', 'Poombarai', 'Observatory Road', 'Silver Cascade'].map(p => <option key={p}>{p}</option>)}
                </select></div>
            </div>
            <div className="fld"><label>Languages you speak *</label>
              <div className="chks">{['Tamil', 'English', 'Hindi', 'Malayalam', 'Telugu', 'Kannada'].map(l => <Chk key={l} label={l} name="lang" />)}</div></div>
            <div className="fld"><label>Comfortable driving</label>
              <div className="chks">{['Manual', 'Automatic', 'SUV', 'Tempo Traveller'].map(c => <Chk key={c} label={c} />)}</div></div>
            <div className="fld"><label>Special knowledge</label>
              <div className="chks">{['Trekking routes', 'Photography spots', 'Berijam permits', 'Night driving', 'Family trips', 'Senior-friendly'].map(s => <Chk key={s} label={s} />)}</div></div>
            <div className="fld"><label>Your day rate (₹) *</label><input type="number" min="800" max="5000" required placeholder="1800" /></div>
          </div>
          <div className="box">
            <h2><i>🪪</i>Verification documents</h2>
            <div className="grid2">
              <div className="fld"><label>Driving licence number *</label><input required placeholder="TN-xx xxxxxxxxxxx" /></div>
              <div className="fld"><label>Government ID number *</label><input required placeholder="Aadhaar — verification only" /></div>
            </div>
            <div className="grid2">
              <Upload label="Licence photo *" hint="📄 Upload licence" />
              <Upload label="Your photo *" hint="🤳 Upload a clear photo" />
            </div>
            <div className="vnote">🔐 <span><b>What we check:</b> licence validity, ID, address proof, background check where available, and your bank details for payouts. You go live with the ✓ Verified badge once every check clears — usually 3–5 days.</span></div>
          </div>
          <button className={'gobig' + (done ? ' done' : '')} disabled={done}>
            {done ? '✓ Application received — verification call within 3–5 days' : 'Apply to drive →'}</button>
        </form>
      </div>
    </div>
  )
}

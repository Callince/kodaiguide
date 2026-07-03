import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../TopBar.jsx'

const Chk = ({ label }) => (
  <label className="chk"><input type="checkbox" /><span>{label}</span></label>)

export default function PartnerStay() {
  const [thumbs, setThumbs] = useState([])
  const [done, setDone] = useState(false)
  const submit = e => {
    e.preventDefault()
    localStorage.setItem('kg-partner-stay', JSON.stringify({ at: new Date().toISOString(), status: 'submitted' }))
    setDone(true); scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <div className="pg-dir">
      <div className="topbar solid">
        <Link className="logo" to="/"><Logo />Kodai<b>Guide</b></Link>
        <Link to="/" style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>✕ Back to app</Link>
      </div>
      <div className="formwrap">
        <div className="hero tight" style={{ padding: '36px 0 8px' }}>
          <small>Partner with KodaiGuide</small>
          <h1>List your property.<br /><em>Reach every traveller in the hills.</em></h1>
          <p>Hotels, homestays, villas, cottages, camps — free to list. Every property is verified before going live, which is exactly why travellers book here.</p>
          <div className="steps"><span><b>1</b> Tell us about the place</span><span><b>2</b> We verify (2–4 days)</span><span><b>3</b> Go live &amp; get bookings</span></div>
        </div>
        <form onSubmit={submit}>
          <div className="box">
            <h2><i>🏡</i>The property</h2>
            <div className="grid2">
              <div className="fld"><label>Property name *</label><input required placeholder="e.g. Misty Pines Homestay" /></div>
              <div className="fld"><label>Type *</label>
                <select required defaultValue=""><option value="" disabled>Choose…</option>
                  {['Hotel', 'Resort', 'Homestay', 'Villa', 'Cottage', 'Guest House', 'Hostel', 'Farm Stay', 'Camping'].map(t => <option key={t}>{t}</option>)}
                </select></div>
              <div className="fld"><label>Rooms / units *</label><input type="number" min="1" required placeholder="6" /></div>
              <div className="fld"><label>Price per night (₹) *</label><input type="number" min="200" required placeholder="2800" /></div>
            </div>
            <div className="fld"><label>Address / area *</label><input required placeholder="Street, area — e.g. Bear Shola Road" /></div>
            <div className="fld"><label>Describe the place</label><textarea placeholder="What makes it special — the view, the food, the silence…" /></div>
            <div className="fld"><label>Amenities</label>
              <div className="chks">{['Parking', 'Breakfast', 'Hot water', 'Wi-Fi', 'Bonfire', 'Pet friendly', 'Wheelchair access', 'EV charging'].map(a => <Chk key={a} label={a} />)}</div></div>
            <div className="fld"><label>Photos</label>
              <label className="up">📷 Tap to add photos (front, rooms, view)
                <input type="file" accept="image/*" multiple
                  onChange={e => setThumbs([...e.target.files].slice(0, 6).map(f => URL.createObjectURL(f)))} /></label>
              <div className="thumbs">{thumbs.map(t => <img key={t} src={t} alt="" />)}</div></div>
          </div>
          <div className="box">
            <h2><i>👤</i>The owner</h2>
            <div className="grid2">
              <div className="fld"><label>Your name *</label><input required placeholder="Full name" /></div>
              <div className="fld"><label>Phone *</label><input type="tel" required placeholder="+91 …" /></div>
              <div className="fld"><label>Email *</label><input type="email" required placeholder="you@example.com" /></div>
              <div className="fld"><label>Government ID number *</label><input required placeholder="Aadhaar / PAN — for verification only" /></div>
            </div>
            <div className="vnote">🔐 <span><b>Verification checklist:</b> identity, ownership, address, property photos, safety basics and payout details are checked by our team before your listing goes live. Nothing is published until every ✓ is green.</span></div>
          </div>
          <button className={'gobig' + (done ? ' done' : '')} disabled={done}>
            {done ? '✓ Application received — our verification team will call within 2–4 days' : 'Submit for verification →'}</button>
        </form>
      </div>
    </div>
  )
}

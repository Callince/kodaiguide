import { useState } from 'react'
import { Link } from 'react-router-dom'
import TopBar from '../TopBar.jsx'

const KEY = 'kg-profile'
const DEFAULTS = {
  name: 'Traveller', email: 'you@example.com', phone: '', lang: 'English', city: '',
  sets: { remind: true, weather: true, deals: false, share: false },
  saved: ['Kodaikanal Lake', 'Pillar Rocks', 'Mannavanur Lake', 'Guna Caves'],
}
const load = () => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return { ...DEFAULTS } } }

export default function Profile() {
  const [P, setP] = useState(load)
  const [editing, setEditing] = useState(false)
  const save = next => { setP(next); localStorage.setItem(KEY, JSON.stringify(next)) }
  const F = (k, label, type = 'text', ph = '') => (
    <div className="pfield"><label>{label}</label>
      <input type={type} disabled={!editing} placeholder={ph} value={P[k] || ''}
        onChange={e => setP({ ...P, [k]: e.target.value })} /></div>)

  return (
    <div className="pg-prof">
      <TopBar trip={false} />
      <div className="wrap">
        <div className="col">
          <div className="pbox">
            <div className="idhead">
              <div className="bigav">{(P.name || 'T').trim()[0].toUpperCase()}</div>
              <div><h1>{P.name || 'Traveller'}</h1><small>{P.email}</small><small>Member since July 2026</small></div>
            </div>
            <div className="pad">
              <p className="sec">My details</p>
              {F('name', 'Full name')}
              {F('email', 'Email', 'email')}
              {F('phone', 'Phone', 'tel', '+91 …')}
              <div className="pfield"><label>Preferred language</label>
                <select disabled={!editing} value={P.lang} onChange={e => setP({ ...P, lang: e.target.value })}>
                  {['English', 'தமிழ் (Tamil)', 'हिन्दी (Hindi)', 'മലയാളം (Malayalam)', 'తెలుగు (Telugu)'].map(l => <option key={l}>{l}</option>)}
                </select></div>
              {F('city', 'Home city', 'text', 'e.g. Chennai')}
              <button className="pbtn p" onClick={() => { if (editing) save(P); setEditing(!editing) }}>
                {editing ? '✓ Save changes' : '✎ Edit profile'}</button>
              <Link className="pbtn g" to="/login">→ Sign in / switch account</Link>
            </div>
          </div>
          <div className="pbox"><div className="pad">
            <p className="sec">Rewards</p>
            <div className="pts"><b>1,240</b><span>points</span></div>
            <div className="bar"><i /></div>
            <div className="tier"><span>Explorer</span><span>760 pts to <b>Trailblazer</b></span></div>
            <ul className="earn">
              <li><b>+200</b> per stay booked · <b>+150</b> per driver hired</li>
              <li><b>+50</b> per helpful review · <b>+300</b> per friend referred</li>
            </ul>
          </div></div>
        </div>

        <div className="col">
          <div className="pbox">
            <div className="pad" style={{ paddingBottom: 8 }}><p className="sec" style={{ margin: 0 }}>My bookings</p></div>
            <div className="bk"><div className="ic" style={{ '--g': 'linear-gradient(135deg,#1c3f5e,#0e2438)' }}>C</div>
              <div><b>The Carlton · 2 nights</b><small>Fri 10 – Sun 12 Jul · 2 guests</small></div><span className="stg ok">Confirmed</span></div>
            <div className="bk"><div className="ic" style={{ '--g': 'linear-gradient(135deg,#0e7c66,#134e40)' }}>M</div>
              <div><b>Murugan S. · full day</b><small>Sat 11 Jul · pickup: Bus Stand</small></div><span className="stg pend">Awaiting driver</span></div>
            <div className="bk"><div className="ic" style={{ '--g': 'linear-gradient(135deg,#c06a35,#6e3a18)' }}>P</div>
              <div><b>Poombarai Farm Stay · 1 night</b><small>Completed · 14 Jun</small></div><span className="stg done">Past · Review?</span></div>
          </div>
          <div className="pbox">
            <div className="pad" style={{ paddingBottom: 10 }}><p className="sec" style={{ margin: 0 }}>Saved places</p></div>
            <div className="savedgrid">
              {P.saved.length === 0 && <small style={{ color: 'var(--muted)' }}>Nothing saved yet — tap ♥ on any place.</small>}
              {P.saved.map((s, i) =>
                <div key={s} className="sp">♥ {s} <u title="Remove"
                  onClick={() => save({ ...P, saved: P.saved.filter((_, j) => j !== i) })}>✕</u></div>)}
            </div>
          </div>
          <div className="pbox">
            <div className="pad" style={{ paddingBottom: 8 }}><p className="sec" style={{ margin: 0 }}>Settings</p></div>
            {[['remind', 'Trip reminders', 'Booking confirmations & check-in alerts'],
              ['weather', 'Weather alerts', 'Fog & heavy-rain warnings for your trip dates'],
              ['deals', 'Deals & rewards news', 'Offers from stays and cafés'],
              ['share', 'Share trip with family', 'Live location during hill drives']].map(([k, t, d]) =>
              <div key={k} className="setrow"><div>{t}<small>{d}</small></div>
                <input type="checkbox" checked={!!P.sets[k]}
                  onChange={e => save({ ...P, sets: { ...P.sets, [k]: e.target.checked } })} /></div>)}
            <div className="danger" onClick={() => {
              if (confirm('Clear your profile data on this device?')) { localStorage.removeItem(KEY); setP({ ...DEFAULTS }) }
            }}>Sign out &amp; clear my data on this device</div>
          </div>
        </div>
      </div>
    </div>
  )
}

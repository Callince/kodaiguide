import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../TopBar.jsx'
import { DB } from '../db.js'

const INR = n => '₹' + n.toLocaleString('en-IN')

/* ---------------- sample datasets (prototype) ---------------- */
const QUEUE = (() => {
  const base = [
    { n: 'Lakeside Whisper Villa', t: 'Property · Villa', chk: 'ID ✓ · Ownership ✓ · Photos ⏳', st: 'p', g: 'linear-gradient(135deg,#3b9bbf,#1c4a5e)' },
    { n: 'Ramesh K.', t: 'Driver · 12 yrs', chk: 'Licence ✓ · ID ✓ · Background ⏳', st: 'p', g: 'linear-gradient(135deg,#5c7d3e,#2c4a18)' },
    { n: 'Hilltop Dorm Co.', t: 'Property · Hostel', chk: 'ID ✓ · Address ✗ mismatch', st: 'no', g: 'linear-gradient(135deg,#8b6fe0,#4a3a80)' },
    { n: 'Suresh M.', t: 'Driver · 7 yrs', chk: 'All checks ✓', st: 'ok', g: 'linear-gradient(135deg,#0e7c66,#134e40)' },
  ]
  try {
    const ps = localStorage.getItem('kg-partner-stay'), pd = localStorage.getItem('kg-partner-driver')
    if (ps) base.unshift({ n: 'New property application', t: 'Property · from this device', chk: 'Submitted ' + new Date(JSON.parse(ps).at).toLocaleDateString('en-IN'), st: 'p', g: 'linear-gradient(135deg,#d99544,#8a5a20)' })
    if (pd) base.unshift({ n: 'New driver application', t: 'Driver · from this device', chk: 'Submitted ' + new Date(JSON.parse(pd).at).toLocaleDateString('en-IN'), st: 'p', g: 'linear-gradient(135deg,#2fb7bd,#155e62)' })
  } catch { /* ignore */ }
  return base
})()

const BOOKINGS = [
  { guest: 'Ananya R.', sub: 'Chennai · 2 guests', item: 'The Carlton · 2 nights', dates: '10–12 Jul', amt: 29000, st: 'ok', lbl: 'Confirmed', g: 'linear-gradient(135deg,#1c3f5e,#0e2438)' },
  { guest: 'Rahul M.', sub: 'Bengaluru · couple', item: 'Driver: Murugan S. · full day', dates: '11 Jul', amt: 1800, st: 'p', lbl: 'Awaiting driver', g: 'linear-gradient(135deg,#0e7c66,#134e40)' },
  { guest: 'Priya K.', sub: 'Hyderabad · family', item: 'Misty Pines Homestay · 3 nights', dates: '15–18 Jul', amt: 8400, st: 'ok', lbl: 'Confirmed', g: 'linear-gradient(135deg,#c06a35,#6e3a18)' },
  { guest: 'Vignesh T.', sub: 'Coimbatore · trek group', item: 'Berijam Edge Camping · 6 tents', dates: '19 Jul', amt: 9000, st: 'no', lbl: 'Refund requested', g: 'linear-gradient(135deg,#8b6fe0,#4a3a80)' },
  { guest: 'Deepak S.', sub: 'Chennai · solo', item: 'Poombarai Farm Stay · 1 night', dates: '14 Jun', amt: 2200, st: 'done', lbl: 'Completed', g: 'linear-gradient(135deg,#d99544,#8a5a20)' },
  { guest: 'Sneha P.', sub: 'Mumbai · couple', item: 'Cloud Nine Villa · 2 nights', dates: '22–24 Jul', amt: 19000, st: 'ok', lbl: 'Confirmed', g: 'linear-gradient(135deg,#2fb7bd,#155e62)' },
]

const REVIEWS = [
  { text: 'Driver knew a sunrise spot not on any map — best morning of the trip.', by: 'Rahul M.', stars: 5, forName: 'Karthik R. (driver)' },
  { text: 'Room smelled damp, heater broken. Front desk fixed it next day.', by: 'Deepak', stars: 3, forName: 'Sterling Kodai Valley' },
  { text: 'Banana-leaf meals were unreal. Felt like eating in someone’s home.', by: 'Maria', stars: 5, forName: 'Mahalakshmi Mess' },
]

const USERS = [
  { name: 'Ananya Rao', email: 'ananya@example.com', joined: 'Jul 2026', trips: 3, pts: 640, g: 'linear-gradient(135deg,#3b6ea3,#1c3a5e)' },
  { name: 'Rahul Menon', email: 'rahul@example.com', joined: 'Jun 2026', trips: 5, pts: 1240, g: 'linear-gradient(135deg,#0e7c66,#134e40)' },
  { name: 'Priya Kumar', email: 'priya@example.com', joined: 'Jul 2026', trips: 2, pts: 380, g: 'linear-gradient(135deg,#c06a35,#6e3a18)' },
  { name: 'Vignesh T.', email: 'vignesh@example.com', joined: 'May 2026', trips: 7, pts: 1980, g: 'linear-gradient(135deg,#8b6fe0,#4a3a80)' },
  { name: 'Sneha Pillai', email: 'sneha@example.com', joined: 'Jul 2026', trips: 1, pts: 150, g: 'linear-gradient(135deg,#2fb7bd,#155e62)' },
]

const PAYMENTS = [
  { who: 'Ananya R. → The Carlton', method: 'UPI', amt: 29000, type: 'in', st: 'ok', lbl: 'Settled', date: '3 Jul' },
  { who: 'Payout → The Carlton', method: 'Bank', amt: 26100, type: 'out', st: 'p', lbl: 'Scheduled', date: '5 Jul' },
  { who: 'Priya K. → Misty Pines', method: 'Card', amt: 8400, type: 'in', st: 'ok', lbl: 'Settled', date: '2 Jul' },
  { who: 'Vignesh T. → Berijam Camping', method: 'UPI', amt: 9000, type: 'in', st: 'no', lbl: 'Refunded', date: '1 Jul' },
  { who: 'Payout → Murugan S. (driver)', method: 'Bank', amt: 1620, type: 'out', st: 'ok', lbl: 'Paid', date: '30 Jun' },
]

const WEEK = [
  { d: 'Mon', b: 14 }, { d: 'Tue', b: 12 }, { d: 'Wed', b: 18 }, { d: 'Thu', b: 16 },
  { d: 'Fri', b: 24 }, { d: 'Sat', b: 28 }, { d: 'Sun', b: 16 },
]
const TOPPLACES = [
  { name: 'Kodaikanal Lake', v: 100 }, { name: 'Pillar Rocks', v: 82 }, { name: "Coaker's Walk", v: 74 },
  { name: 'Guna Caves', v: 61 }, { name: 'Silver Cascade', v: 55 },
]

const VIEWS = [
  ['dash', '📊', 'Dashboard'], ['queue', '📋', 'Verification'], ['bookings', '📅', 'Bookings'],
  ['listings', '🏡', 'Listings'], ['drivers', '🚗', 'Drivers'], ['reviews', '⭐', 'Reviews'],
  ['users', '👥', 'Users'], ['payments', '💳', 'Payments'], ['analytics', '📈', 'Analytics'], ['data', '🗄', 'Data manager'],
]

const StatTag = ({ st, lbl }) => <span className={'tag ' + (st === 'ok' ? 'ok' : st === 'no' ? 'no' : st === 'done' ? '' : 'p')}
  style={st === 'done' ? { background: '#ececec', color: '#6d6d6d' } : undefined}>{lbl}</span>

const Who = ({ g, name, sub }) => (
  <div className="who"><div className="wav" style={{ '--g': g }}>{name[0]}</div><div>{name}<small>{sub}</small></div></div>)

/* ---------------- views ---------------- */
function Dashboard({ go }) {
  return <>
    <div className="astats">
      <div className="ast"><small>Bookings · 7 days</small><b>128</b><i>▲ 12% vs last week</i></div>
      <div className="ast"><small>Revenue · 7 days</small><b>₹4.2L</b><i>▲ 8%</i></div>
      <div className="ast"><small>Active drivers</small><b>{DB.list('drivers').length}</b><i>2 on trips now</i></div>
      <div className="ast"><small>Live listings</small><b>{DB.list('stays').length}</b><i className="dn">1 flagged</i></div>
      <div className="ast"><small>Avg rating</small><b>4.6★</b><i>632 reviews</i></div>
    </div>
    <div className="grid2a">
      <div className="abox">
        <div className="abh"><b>📅 Latest bookings</b><span onClick={() => go('bookings')} style={{ cursor: 'pointer', color: 'var(--teal)', fontWeight: 600 }}>View all →</span></div>
        <table><tbody>
          {BOOKINGS.slice(0, 4).map((b, i) =>
            <tr key={i}><td><Who g={b.g} name={b.guest} sub={b.item} /></td><td style={{ textAlign: 'right' }}><StatTag st={b.st} lbl={b.lbl} /></td></tr>)}
        </tbody></table>
      </div>
      <div className="abox">
        <div className="abh"><b>📋 Verification queue</b><span onClick={() => go('queue')} style={{ cursor: 'pointer', color: 'var(--teal)', fontWeight: 600 }}>{QUEUE.length} pending →</span></div>
        <table><tbody>
          {QUEUE.slice(0, 4).map((s, i) =>
            <tr key={i}><td><Who g={s.g} name={s.n} sub={s.t} /></td>
              <td style={{ textAlign: 'right' }}><StatTag st={s.st} lbl={s.st === 'ok' ? 'Ready' : s.st === 'no' ? 'Blocked' : 'In review'} /></td></tr>)}
        </tbody></table>
      </div>
    </div>
  </>
}

function Verification() {
  const [decided, setDecided] = useState({})
  return <div className="abox">
    <div className="abh"><b>🔐 Verification queue</b><span>Nothing goes live until every check is green</span></div>
    <table><tbody>
      <tr><th>Applicant</th><th>Checks</th><th>Status</th><th style={{ textAlign: 'right' }}>Action</th></tr>
      {QUEUE.map((s, i) => {
        const dec = decided[i]
        const tag = dec ? (dec === 'ok' ? ['ok', 'Approved'] : ['no', 'Rejected'])
          : s.st === 'ok' ? ['ok', 'Ready'] : s.st === 'no' ? ['no', 'Blocked'] : ['p', 'In review']
        return <tr key={i} style={{ opacity: dec ? .55 : 1 }}>
          <td><Who g={s.g} name={s.n} sub={s.t} /></td>
          <td style={{ color: 'var(--muted)' }}>{s.chk}</td>
          <td><span className={'tag ' + tag[0]}>{tag[1]}</span></td>
          <td><div className="act">
            <button className="bb ok" disabled={!!dec} onClick={() => setDecided({ ...decided, [i]: 'ok' })}>Approve</button>
            <button className="bb no" disabled={!!dec} onClick={() => setDecided({ ...decided, [i]: 'no' })}>Reject</button>
          </div></td>
        </tr>
      })}
    </tbody></table>
    <p className="anote">Applications submitted from the partner forms on this device appear here automatically.</p>
  </div>
}

function Bookings() {
  const [f, setF] = useState('All')
  const tabs = [['All', null], ['Confirmed', 'ok'], ['Pending', 'p'], ['Cancelled', 'no'], ['Completed', 'done']]
  const rows = BOOKINGS.filter(b => f === 'All' || b.lbl === f || (f === 'Confirmed' && b.st === 'ok') || (f === 'Pending' && b.st === 'p') || (f === 'Cancelled' && b.st === 'no') || (f === 'Completed' && b.st === 'done'))
  return <div className="abox">
    <div className="abh"><b>📅 Bookings</b><span>{BOOKINGS.length} total</span></div>
    <div className="abar">{tabs.map(([t]) => <button key={t} className={'tab' + (f === t ? ' on' : '')} onClick={() => setF(t)}>{t}</button>)}</div>
    <table><tbody>
      <tr><th>Guest</th><th>Booked</th><th>Dates</th><th>Amount</th><th style={{ textAlign: 'right' }}>Status</th></tr>
      {rows.map((b, i) => <tr key={i}>
        <td><Who g={b.g} name={b.guest} sub={b.sub} /></td><td>{b.item}</td><td>{b.dates}</td>
        <td><b>{INR(b.amt)}</b></td><td style={{ textAlign: 'right' }}><StatTag st={b.st} lbl={b.lbl} /></td>
      </tr>)}
    </tbody></table>
  </div>
}

function Listings() {
  const stays = DB.list('stays')
  const [state, setState] = useState(() => Object.fromEntries(stays.map((_, i) => [i, i === 4 ? 'flag' : 'live'])))
  const cycle = i => setState(s => ({ ...s, [i]: s[i] === 'live' ? 'off' : 'live' }))
  return <div className="abox">
    <div className="abh"><b>🏡 Listings</b><span>{stays.length} properties · edit content in Data manager</span></div>
    <table><tbody>
      <tr><th>Property</th><th>Type</th><th>Price</th><th>Rating</th><th>Status</th><th style={{ textAlign: 'right' }}>Action</th></tr>
      {stays.map((s, i) => <tr key={s.name}>
        <td><Who g={s.g} name={s.name} sub={s.near} /></td><td>{s.type}</td><td><b>{INR(s.price)}</b>/n</td>
        <td>★ {s.rating} <span style={{ color: 'var(--muted)' }}>({s.reviews})</span></td>
        <td><span className={'pill ' + state[i]}>{state[i] === 'flag' ? 'Flagged' : state[i] === 'off' ? 'Hidden' : 'Live'}</span></td>
        <td><div className="act">
          <button className="tgl" onClick={() => cycle(i)}>{state[i] === 'off' ? 'Publish' : 'Hide'}</button>
        </div></td>
      </tr>)}
    </tbody></table>
  </div>
}

function DriversView() {
  const drivers = DB.list('drivers')
  const [active, setActive] = useState(() => Object.fromEntries(drivers.map((_, i) => [i, true])))
  return <div className="abox">
    <div className="abh"><b>🚗 Drivers</b><span>{drivers.length} verified · edit in Data manager</span></div>
    <table><tbody>
      <tr><th>Driver</th><th>Verification</th><th>Trips</th><th>Rate</th><th>Status</th><th style={{ textAlign: 'right' }}>Action</th></tr>
      {drivers.map((d, i) => <tr key={d.name}>
        <td><Who g={d.g} name={d.name} sub={d.pickup} /></td>
        <td style={{ color: 'var(--teal)', fontWeight: 600 }}>✓ ID ✓ Licence ✓ Background</td>
        <td>{d.trips} · ★ {d.rating}</td><td><b>{INR(d.price)}</b>/day</td>
        <td><span className={'pill ' + (active[i] ? 'live' : 'off')}>{active[i] ? 'Active' : 'Paused'}</span></td>
        <td><div className="act"><button className="tgl" onClick={() => setActive(a => ({ ...a, [i]: !a[i] }))}>{active[i] ? 'Pause' : 'Activate'}</button></div></td>
      </tr>)}
    </tbody></table>
  </div>
}

function Reviews() {
  const [done, setDone] = useState({})
  return <div className="abox">
    <div className="abh"><b>⭐ Reviews awaiting moderation</b><span>verified-booking reviews only</span></div>
    <table><tbody>
      <tr><th>Review</th><th>For</th><th style={{ textAlign: 'right' }}>Action</th></tr>
      {REVIEWS.map((r, i) => <tr key={i} style={{ opacity: done[i] ? .55 : 1 }}>
        <td>“{r.text}” <small style={{ color: 'var(--muted)' }}>{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)} · {r.by}</small></td>
        <td>{r.forName}</td>
        <td><div className="act">
          {done[i] ? <span className={'tag ' + (done[i] === 'ok' ? 'ok' : 'no')}>{done[i] === 'ok' ? 'Published' : 'Rejected'}</span> : <>
            <button className="bb ok" onClick={() => setDone({ ...done, [i]: 'ok' })}>Publish</button>
            <button className="bb no" onClick={() => setDone({ ...done, [i]: 'no' })}>Reject</button></>}
        </div></td>
      </tr>)}
    </tbody></table>
  </div>
}

function Users() {
  return <div className="abox">
    <div className="abh"><b>👥 Users</b><span>{USERS.length} shown · {USERS.reduce((a, u) => a + u.trips, 0)} trips total</span></div>
    <table><tbody>
      <tr><th>User</th><th>Joined</th><th>Trips</th><th>Reward pts</th><th style={{ textAlign: 'right' }}>Action</th></tr>
      {USERS.map((u, i) => <tr key={i}>
        <td><Who g={u.g} name={u.name} sub={u.email} /></td><td>{u.joined}</td><td>{u.trips}</td>
        <td><b>{u.pts.toLocaleString('en-IN')}</b></td>
        <td><div className="act"><button className="tgl">View</button></div></td>
      </tr>)}
    </tbody></table>
  </div>
}

function Payments() {
  const income = PAYMENTS.filter(p => p.type === 'in' && p.st !== 'no').reduce((a, p) => a + p.amt, 0)
  const payouts = PAYMENTS.filter(p => p.type === 'out').reduce((a, p) => a + p.amt, 0)
  const refunds = PAYMENTS.filter(p => p.st === 'no').reduce((a, p) => a + p.amt, 0)
  return <>
    <div className="astats">
      <div className="ast"><small>Collected</small><b>{INR(income)}</b><i>this week</i></div>
      <div className="ast"><small>Payouts due</small><b>{INR(payouts)}</b><i>to partners</i></div>
      <div className="ast"><small>Refunds</small><b>{INR(refunds)}</b><i className="dn">1 case</i></div>
      <div className="ast"><small>Platform fee (10%)</small><b>{INR(Math.round(income * 0.1))}</b><i>net revenue</i></div>
    </div>
    <div className="abox">
      <div className="abh"><b>💳 Transactions</b><span>UPI · Cards · Net banking · Wallets</span></div>
      <table><tbody>
        <tr><th>Transaction</th><th>Method</th><th>Amount</th><th>Date</th><th style={{ textAlign: 'right' }}>Status</th></tr>
        {PAYMENTS.map((p, i) => <tr key={i}>
          <td>{p.who}</td><td>{p.method}</td>
          <td style={{ color: p.type === 'out' ? 'var(--red)' : 'var(--teal)', fontWeight: 700 }}>{p.type === 'out' ? '−' : '+'}{INR(p.amt)}</td>
          <td>{p.date}</td>
          <td style={{ textAlign: 'right' }}><StatTag st={p.st} lbl={p.lbl} /></td>
        </tr>)}
      </tbody></table>
    </div>
  </>
}

function Analytics() {
  const maxB = Math.max(...WEEK.map(w => w.b))
  return <div className="grid2a">
    <div className="abox">
      <div className="abh"><b>📈 Bookings · last 7 days</b><span>128 total</span></div>
      <div className="chart">{WEEK.map(w => <div className="col" key={w.d}>
        <b>{w.b}</b><div className="bar" style={{ height: (w.b / maxB * 100) + '%' }} /><small>{w.d}</small>
      </div>)}</div>
    </div>
    <div className="abox">
      <div className="abh"><b>🏆 Most-visited places</b><span>from map opens</span></div>
      <div className="hbars">{TOPPLACES.map(p => <div className="hbar" key={p.name}>
        <span>{p.name}</span><div className="track"><div className="fill" style={{ width: p.v + '%' }} /></div><b>{p.v}</b>
      </div>)}</div>
    </div>
    <div className="abox">
      <div className="abh"><b>🧭 Booking mix</b><span>this month</span></div>
      <div className="hbars">
        {[['Stays', 58, '#0e7c66'], ['Drivers', 27, '#8b6fe0'], ['Camping', 9, '#c06a35'], ['Add-ons', 6, '#d99544']].map(([l, v, c]) =>
          <div className="hbar" key={l}><span>{l}</span><div className="track"><div className="fill" style={{ width: v + '%', background: c }} /></div><b>{v}%</b></div>)}
      </div>
    </div>
    <div className="abox">
      <div className="abh"><b>📍 Traffic by source</b></div>
      <div className="hbars">
        {[['Organic search', 44], ['Direct / app', 31], ['Social', 15], ['Referral', 10]].map(([l, v]) =>
          <div className="hbar" key={l}><span>{l}</span><div className="track"><div className="fill" style={{ width: v + '%' }} /></div><b>{v}%</b></div>)}
      </div>
    </div>
  </div>
}

const DCOLS = { places: 'Places', stays: 'Stays', drivers: 'Drivers', foods: 'Food', services: 'Services' }
const DSUM = {
  places: x => x.cat, stays: x => x.type + ' · ₹' + x.price,
  drivers: x => x.pickup + ' · ₹' + x.price + '/day', foods: x => x.cat + ' · ' + x.area, services: x => x.cat,
}
function DataManager() {
  const [dcur, setDcur] = useState('places')
  const [rev, setRev] = useState(0)
  const [editIdx, setEditIdx] = useState(null)
  const [json, setJson] = useState('')
  const [err, setErr] = useState('')
  const dlg = useRef(null)
  const rows = useMemo(() => DB.list(dcur), [dcur, rev])
  const openEdit = i => {
    setEditIdx(i); setErr('')
    setJson(JSON.stringify(i < 0 ? { ...(DB.list(dcur)[0] || {}), name: 'New entry' } : DB.list(dcur)[i], null, 1))
    dlg.current.showModal()
  }
  const saveEdit = () => {
    try {
      const obj = JSON.parse(json)
      editIdx < 0 ? DB.add(dcur, obj) : DB.update(dcur, editIdx, obj)
      dlg.current.close(); setRev(r => r + 1)
    } catch (e) { setErr('Invalid JSON: ' + e.message.slice(0, 60)) }
  }
  return <div className="abox">
    <div className="abh"><b>🗄 Data manager</b><span>edits apply across the whole app on this device</span></div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '14px 20px 4px' }}>
      {Object.entries(DCOLS).map(([k, label]) =>
        <button key={k} className={'bb ' + (k === dcur ? 'ok' : 'gh')} onClick={() => setDcur(k)}>{label} ({DB.list(k).length})</button>)}
    </div>
    <table><tbody>
      <tr><th>#</th><th>Name</th><th>Summary</th><th style={{ textAlign: 'right' }}>Action</th></tr>
      {rows.map((x, i) => <tr key={i}>
        <td style={{ color: 'var(--muted)' }}>{i + 1}</td><td><b>{x.name || '—'}</b></td>
        <td style={{ color: 'var(--muted)' }}>{DSUM[dcur](x)}</td>
        <td><div className="act">
          <button className="bb gh" onClick={() => openEdit(i)}>✎ Edit</button>
          <button className="bb no" onClick={() => { if (confirm(`Delete "${x.name || 'entry'}"?`)) { DB.remove(dcur, i); setRev(r => r + 1) } }}>Delete</button>
        </div></td>
      </tr>)}
    </tbody></table>
    <div style={{ display: 'flex', gap: 8, padding: '14px 20px' }}>
      <button className="bb ok" onClick={() => openEdit(-1)}>＋ Add entry</button>
      <button className="bb gh" onClick={() => { if (confirm('Discard all edits and restore defaults?')) { DB.reset(dcur); setRev(r => r + 1) } }}>↺ Reset to defaults</button>
      <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--muted)' }}>{DB.edited(dcur) ? '⚠ Custom data on this device' : 'Default data'}</span>
    </div>
    <dialog ref={dlg}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', fontWeight: 700, fontSize: 14 }}>{editIdx < 0 ? 'Add to ' : 'Edit — '}{DCOLS[dcur]}</div>
      <textarea spellCheck={false} value={json} onChange={e => setJson(e.target.value)} />
      <div style={{ display: 'flex', gap: 8, padding: '14px 20px', borderTop: '1px solid var(--line)' }}>
        <button className="bb ok" onClick={saveEdit}>Save</button>
        <button className="bb gh" onClick={() => dlg.current.close()}>Cancel</button>
        <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--red)' }}>{err}</span>
      </div>
    </dialog>
  </div>
}

const TITLES = {
  dash: ['Good morning, team 🌄', 'ops console overview'],
  queue: ['Verification queue', 'approve partners before they go live'],
  bookings: ['Bookings', 'stays, drivers and add-ons'],
  listings: ['Listings', 'manage published properties'],
  drivers: ['Drivers', 'verified local drivers'],
  reviews: ['Reviews', 'moderate verified-booking reviews'],
  users: ['Users', 'travellers on KodaiGuide'],
  payments: ['Payments', 'collections, payouts and refunds'],
  analytics: ['Analytics', 'traffic and booking trends'],
  data: ['Data manager', 'edit every collection'],
}

export default function Admin() {
  const [view, setView] = useState('dash')
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const [title, sub] = TITLES[view]
  return (
    <div className="pg-admin">
      <div className="shell">
        <aside>
          <Link className="alogo" to="/"><Logo />Kodai<b>Guide</b>
            <span style={{ fontSize: 10, background: 'rgba(255,255,255,.14)', padding: '2px 8px', borderRadius: 99, marginLeft: 4 }}>ADMIN</span></Link>
          <div className="sechead">Operations</div>
          {VIEWS.map(([k, ic, label]) =>
            <button key={k} className={'navbtn' + (view === k ? ' on' : '')} onClick={() => setView(k)}>
              <span>{ic}</span>{label}{k === 'queue' && <u>{QUEUE.length}</u>}</button>)}
        </aside>
        <main>
          <h1>{title}</h1>
          <p className="sub">{today} · {sub} · prototype, actions update this device only</p>
          {view === 'dash' && <Dashboard go={setView} />}
          {view === 'queue' && <Verification />}
          {view === 'bookings' && <Bookings />}
          {view === 'listings' && <Listings />}
          {view === 'drivers' && <DriversView />}
          {view === 'reviews' && <Reviews />}
          {view === 'users' && <Users />}
          {view === 'payments' && <Payments />}
          {view === 'analytics' && <Analytics />}
          {view === 'data' && <DataManager />}
        </main>
      </div>
    </div>
  )
}

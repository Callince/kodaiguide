import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import TopBar from '../TopBar.jsx'
import { DB } from '../db.js'

const DRIVERS = DB.list('drivers')
const SKILLSET = ['All', ...new Set(DRIVERS.flatMap(d => d.skills))].slice(0, 9)
const INR = n => '₹' + n.toLocaleString('en-IN')
const DAYNAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Drivers() {
  const [filter, setFilter] = useState('All')
  const [sort, setSort] = useState('rating')
  const [cur, setCur] = useState(-1)
  const [selDay, setSelDay] = useState(-1)
  const [booked, setBooked] = useState(false)
  const match = d => filter === 'All' || d.skills.includes(filter)

  const order = useMemo(() =>
    DRIVERS.map((d, i) => ({ d, i })).filter(x => match(x.d))
      .sort((a, b) => sort === 'price' ? a.d.price - b.d.price : b.d[sort] - a.d[sort]),
    [filter, sort])

  const nextIdx = (i, dir) => {
    const list = order.map(x => x.i)
    if (!list.length) return i
    const pos = list.indexOf(i)
    return list[(pos + dir + list.length) % list.length]
  }
  const select = i => { setCur(i); setSelDay(-1); setBooked(false) }
  const close = () => setCur(-1)

  const d = cur >= 0 ? DRIVERS[cur] : null
  const today = new Date()
  const days = d ? Array.from({ length: 7 }, (_, k) => {
    const dt = new Date(today); dt.setDate(today.getDate() + k)
    return { k, dt, busy: d.busy.includes(k) }
  }) : []
  const selDt = selDay >= 0 ? days[selDay].dt : null

  return (
    <div className="pg-dir">
      <TopBar float />
      <div className="hero">
        <small>Unique to KodaiGuide</small>
        <h1>Local drivers who drive <em>your own car.</em></h1>
        <p>Ghat roads, hairpin bends, sudden fog — let someone who grew up on these hills take the wheel of your vehicle while you watch the valley go by.</p>
        <div className="trust">
          <span><b>✓</b> ID &amp; licence verified</span><span><b>✓</b> Background checked</span>
          <span><b>★</b> Rated by real travellers</span><span><b>₹</b> Fixed day rates, no haggling</span>
          <Link to="/partner/driver">🚗 You drive? Join us →</Link>
        </div>
      </div>

      <div className="dirbar">
        {SKILLSET.map(s =>
          <div key={s} className={'f' + (filter === s ? ' on' : '')} onClick={() => setFilter(s)}>{s}</div>)}
        <div className="sortrow">Sort
          <select value={sort} onChange={e => setSort(e.target.value)}>
            <option value="rating">Top rated</option><option value="price">Price: low to high</option>
            <option value="yrs">Most experienced</option><option value="trips">Most trips</option>
          </select></div>
      </div>

      <div className="grid">
        {order.length === 0 && <div className="empty">No drivers for this filter yet.</div>}
        {order.map(({ d: dr, i }) => {
          const freeToday = !dr.busy.includes(0)
          let nf = 0; while (dr.busy.includes(nf) && nf < 7) nf++
          const dt = new Date(); dt.setDate(dt.getDate() + nf)
          return (
            <div key={dr.name} className={'card' + (i === cur ? ' is-active' : '')} onClick={() => select(i)}>
              <div className="chd" style={{ '--g': dr.g }}>
                {dr.rating >= 4.8 ? <div className="ribbon">⭑ Top rated</div> : <div className="vtick">✓ Verified</div>}
                <div className="av" style={{ '--pic': `url('${dr.photo}')` }}><u className={freeToday ? '' : 'off'} /></div>
                <div><h3>{dr.name}</h3>
                  <span className="rt"><b>★ {dr.rating}</b> <span>· {dr.trips} trips · {dr.yrs} yrs</span></span>
                  <small>📍 {dr.pickup}</small></div>
                <div className={'avail ' + (freeToday ? 'now' : 'later')}>
                  {freeToday ? 'Available today' : 'Next free: ' + DAYNAMES[dt.getDay()] + ' ' + dt.getDate()}</div>
              </div>
              <div className="cbd">
                <div className="fact"><i>🗣</i><b>{dr.langs.join(' · ')}</b></div>
                <div className="fact"><i>🚗</i>Drives <b>{dr.cars.join(' · ')}</b> — your vehicle</div>
                <div className="tags">{dr.skills.map(s => <span key={s}>{s}</span>)}</div>
                <div className="cft"><div className="pr">{INR(dr.price)} <small>/ day</small></div>
                  <div className="go">View &amp; book</div></div>
              </div>
            </div>)
        })}
      </div>

      <div className={'scrim' + (d ? ' on' : '')} onClick={close} />
      <aside className={'panel' + (d ? ' open' : '')}>
        {d && <>
          <div className="ph" style={{ '--g': d.g, minHeight: 196 }}>
            <div className="vbadges">{['✓ ID', '✓ Licence', '✓ Background', '✓ Bank'].map(v => <span key={v} className="vb">{v}</span>)}</div>
            <button className="close" onClick={close}>✕</button>
            <div className="idrow">
              <div className="av2" style={{ '--pic': `url('${d.photo}')` }} />
              <div><h2>{d.name}</h2><small>📍 {d.pickup}</small></div>
            </div>
          </div>
          <div className="pbody">
            <div className="statgrid">
              <div className="st"><b>{d.yrs}</b><small>Years</small></div>
              <div className="st"><b>{d.trips}</b><small>Trips</small></div>
              <div className="st"><b>★ {d.rating}</b><small>Rating</small></div>
            </div>
            <p className="sec">Languages</p><div className="ptags">{d.langs.map(l => <span key={l}>{l}</span>)}</div>
            <p className="sec">Knows best</p><div className="ptags">{d.skills.map(s => <span key={s}>{s}</span>)}</div>
            <p className="sec">Drives your vehicle — comfortable with</p>
            <div className="ptags">{d.cars.map(c => <span key={c}>🚗 {c}</span>)}</div>
            <div className="rev"><p>{d.quote}</p><small>— {d.by}</small></div>
            <div className="bookbox">
              <div className="price">{INR(d.price)} <small>/ day · drives your vehicle</small></div>
              <div className="days">
                {days.map(({ k, dt, busy }) =>
                  <div key={k} className={'day' + (busy ? ' busy' : '') + (k === selDay ? ' sel' : '')}
                    onClick={() => !busy && (setSelDay(k), setBooked(false))}>
                    <small>{DAYNAMES[dt.getDay()]}</small><b>{dt.getDate()}</b>
                  </div>)}
              </div>
              <p className="note" style={{ textAlign: 'left', margin: '0 0 12px' }}>Next 7 days · tap an available day</p>
              <button className={'bookbtn' + (booked ? ' done' : '')} disabled={selDay < 0 || booked} onClick={() => setBooked(true)}>
                {booked ? '✓ Request sent — driver will confirm'
                  : selDay < 0 ? 'Select a day to book'
                    : `Book ${d.name.split(' ')[0]} · ${DAYNAMES[selDt.getDay()]} ${selDt.getDate()} · ${INR(d.price)}`}
              </button>
              <p className="note">ID, licence &amp; background verified by KodaiGuide · Prototype — no payment taken</p>
            </div>
            <div className="pgr">
              <button className="nv" onClick={() => select(nextIdx(cur, -1))}>‹</button>
              <div className="nx">UP NEXT<b>{DRIVERS[nextIdx(cur, 1)].name}</b></div>
              <button className="nv" onClick={() => select(nextIdx(cur, 1))}>›</button>
            </div>
          </div>
        </>}
      </aside>
    </div>
  )
}

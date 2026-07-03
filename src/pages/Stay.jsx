import { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import L from 'leaflet'
import TopBar, { useHeaderBottom } from '../TopBar.jsx'
import { DB } from '../db.js'

const STAYS = DB.list('stays')
const TYPES = ['All', ...new Set(STAYS.map(s => s.type))]
const INR = n => '₹' + n.toLocaleString('en-IN')
const TOWN = [10.2379, 77.4892]
const km = (a, b) => {
  const R = 6371, dLa = (b[0] - a[0]) * Math.PI / 180, dLo = (b[1] - a[1]) * Math.PI / 180
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * Math.sin(dLo / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export default function Stay() {
  const [filter, setFilter] = useState('All')
  const [cur, setCur] = useState(-1)
  const [din, setDin] = useState(''); const [dout, setDout] = useState('')
  const [booked, setBooked] = useState(false)
  const mapRef = useRef(null)
  const filterTop = useHeaderBottom()
  const match = s => filter === 'All' || s.type === filter

  const icons = useMemo(() => STAYS.map((s, i) => L.divIcon({
    className: '',
    html: `<div class="ppin${i === cur ? ' is-active' : ''}${match(s) ? '' : ' dim'}">${INR(s.price)}<small>/n</small></div>`,
    iconSize: [0, 0],
  })), [cur, filter])

  const select = i => {
    setCur(i); setBooked(false)
    const s = STAYS[i]
    mapRef.current?.flyTo([s.ll[0], s.ll[1] + (window.innerWidth > 760 ? 0.004 : 0)], 15, { duration: 1 })
  }
  const close = () => setCur(-1)
  const pickFilter = t => {
    setFilter(t)
    const vis = STAYS.filter(s => t === 'All' || s.type === t)
    if (vis.length) mapRef.current?.flyToBounds(vis.map(s => s.ll), { padding: [70, 70], duration: .8 })
  }
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') close() }
    addEventListener('keydown', h); return () => removeEventListener('keydown', h)
  }, [])

  const s = cur >= 0 ? STAYS[cur] : null
  const nights = din && dout ? Math.round((new Date(dout) - new Date(din)) / 864e5) : 0
  const d = s ? km(TOWN, s.ll) : 0
  return (
    <div className="pg-map">
      <MapContainer ref={mapRef} className="mapbg" bounds={STAYS.map(x => x.ll)} boundsOptions={{ padding: [70, 70] }} zoomControl={false}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" attribution="© OSM · CARTO" />
        {STAYS.map((st, i) =>
          <Marker key={st.name} position={st.ll} icon={icons[i]} eventHandlers={{ click: () => select(i) }} />)}
      </MapContainer>

      <TopBar float />
      <div className="filters fx" style={{ top: filterTop }}>
        {TYPES.map(t =>
          <div key={t} className={'f' + (filter === t ? ' on' : '')} onClick={() => pickFilter(t)}>{t}</div>)}
      </div>

      <div className="dock">
        {STAYS.map((st, i) =>
          <div key={st.name} className={'chip' + (i === cur ? ' is-active' : '') + (match(st) ? '' : ' hide')} onClick={() => select(i)}>
            <div className="th" style={{ background: st.g, fontStyle: 'italic', fontFamily: 'Newsreader,serif' }}>{st.name[0]}</div>
            <div><b>{st.name}</b><br /><small>{st.type} · {INR(st.price)}/n</small></div>
          </div>)}
      </div>

      <aside className={'panel' + (s ? ' open' : '')}>
        {s && <>
          <div className="ph" style={{ background: s.g, minHeight: 210 }}>
            <div className="num">{s.type}</div>
            <div className="vb" style={{ position: 'absolute', right: 58, top: 14 }}>✓ Verified</div>
            <button className="close" onClick={close}>✕</button>
            <div className="nm"><h2>{s.name}</h2><span className="sub">{s.near}</span></div>
          </div>
          <div className="pbody">
            <div className="stars">{'★'.repeat(Math.round(s.rating))}{'☆'.repeat(5 - Math.round(s.rating))}
              <span>{s.rating} · {s.reviews} verified reviews</span></div>
            <div className="ptags">
              <span>🛏 {s.rooms} rooms</span><span>👥 Sleeps {s.sleeps}</span>
              <span>⏰ In 1 pm · Out 11 am</span>
              <span>📏 {d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(1) + ' km'} from bus stand</span>
            </div>
            <div className="ptags">{s.am.map(a => <span key={a}>{a}</span>)}</div>
            <div className="bookbox">
              <div className="price">{INR(s.price)} <small>/ night</small></div>
              <div className="dates">
                <div><label>Check in</label><input type="date" value={din} onChange={e => setDin(e.target.value)} /></div>
                <div><label>Check out</label><input type="date" value={dout} onChange={e => setDout(e.target.value)} /></div>
              </div>
              {nights >= 1 && <div className="total"><span>{INR(s.price)} × {nights} night{nights > 1 ? 's' : ''}</span><b>{INR(s.price * nights)}</b></div>}
              <button className={'bookbtn' + (booked ? ' done' : '')} onClick={() => setBooked(true)}>
                {booked ? '✓ Request sent — host will confirm' : 'Request to book'}</button>
              <p className="note">Free cancellation up to 48 hrs before check-in · Prototype — no payment taken</p>
            </div>
          </div>
        </>}
      </aside>
    </div>
  )
}

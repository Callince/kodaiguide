import { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import L from 'leaflet'
import TopBar, { useHeaderBottom } from '../TopBar.jsx'
import { DB } from '../db.js'

const SPOTS = DB.list('foods')
const CATS = ['All', ...new Set(SPOTS.map(s => s.cat))]
const hourNow = () => { const n = new Date(); return n.getHours() + n.getMinutes() / 60 }
const isOpen = s => { const h = hourNow(); return h >= s.open[0] && h < s.open[1] }
const fmt = h => {
  const H = Math.floor(h), M = Math.round((h - H) * 60)
  return ((H + 11) % 12) + 1 + (M ? ':' + String(M).padStart(2, '0') : '') + ' ' + (H < 12 ? 'am' : 'pm')
}

export default function Food() {
  const [filter, setFilter] = useState('All')
  const [vegOnly, setVegOnly] = useState(false)
  const [cur, setCur] = useState(-1)
  const mapRef = useRef(null)
  const filterTop = useHeaderBottom()
  const match = s => (filter === 'All' || s.cat === filter) && (!vegOnly || s.veg)

  const icons = useMemo(() => SPOTS.map((s, i) => L.divIcon({
    className: '',
    html: `<div class="fpin${isOpen(s) ? '' : ' shut'}${i === cur ? ' is-active' : ''}${match(s) ? '' : ' dim'}">
      <i class="${s.veg ? '' : 'nv'}"></i>${s.name} <small>★${s.rating}</small></div>`,
    iconSize: [0, 0],
  })), [cur, filter, vegOnly])

  const nextIdx = (i, d) => {
    for (let k = 1; k <= SPOTS.length; k++) {
      const j = (i + d * k + SPOTS.length * k) % SPOTS.length
      if (match(SPOTS[j])) return j
    }
    return i
  }
  const select = i => {
    setCur(i)
    const s = SPOTS[i]
    mapRef.current?.flyTo([s.ll[0], s.ll[1] + (window.innerWidth > 760 ? 0.003 : 0)], 16, { duration: 1 })
  }
  const close = () => setCur(-1)
  useEffect(() => {
    const h = e => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') select(nextIdx(cur < 0 ? 0 : cur, 1))
      if (e.key === 'ArrowLeft') select(nextIdx(cur < 0 ? 0 : cur, -1))
    }
    addEventListener('keydown', h); return () => removeEventListener('keydown', h)
  })

  const s = cur >= 0 ? SPOTS[cur] : null
  return (
    <div className="pg-map">
      <MapContainer ref={mapRef} className="mapbg" bounds={SPOTS.map(x => x.ll)} boundsOptions={{ padding: [70, 70] }} zoomControl={false}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" attribution="© OSM · CARTO" />
        {SPOTS.map((sp, i) =>
          <Marker key={sp.name} position={sp.ll} icon={icons[i]} eventHandlers={{ click: () => select(i) }} />)}
      </MapContainer>

      <TopBar float />
      <div className="filters fx" style={{ top: filterTop }}>
        {CATS.map(c =>
          <div key={c} className={'f' + (filter === c ? ' on' : '')} onClick={() => setFilter(c)}>{c}</div>)}
        <div className={'vegtoggle' + (vegOnly ? ' on' : '')} onClick={() => setVegOnly(v => !v)}><i /> Pure veg</div>
      </div>

      <div className="dock">
        {SPOTS.map((sp, i) =>
          <div key={sp.name} className={'chip' + (i === cur ? ' is-active' : '') + (match(sp) ? '' : ' hide')} onClick={() => select(i)}>
            <div className="th" style={{ background: sp.g }}>{sp.ic}</div>
            <div><b>{sp.name}</b><br /><small>{sp.cat} · ★ {sp.rating} · {'₹'.repeat(sp.pr)}</small></div>
          </div>)}
      </div>

      <aside className={'panel' + (s ? ' open' : '')}>
        {s && <>
          <div className="ph" style={{ background: s.g, minHeight: 170 }}>
            <div className={'openbadge ' + (isOpen(s) ? 'now' : 'shut')}>
              {isOpen(s) ? 'Open now' : 'Closed · opens ' + fmt(s.open[0])}</div>
            <button className="close" onClick={close}>✕</button>
            <div className="nm"><h2>{s.full}</h2><span className="sub">📍 {s.area}</span></div>
          </div>
          <div className="pbody">
            <div className="rowline"><span><b>★ {s.rating}</b> ({s.rev.toLocaleString('en-IN')})</span> · <span>{s.cat}</span> ·
              <span>{'₹'.repeat(s.pr)} price</span> · <span>{s.veg ? '🟢 Pure veg' : '🔴 Serves non-veg'}</span></div>
            <p className="dish">“{s.dish}”</p>
            <p className="sec">Must try</p>
            <ul className="menu">{s.menu.map(([n, pr]) => <li key={n}><em>{n}</em><b>{pr}</b></li>)}</ul>
            <p className="sec">Good for</p>
            <div className="ptags">{s.good.map(g => <span key={g}>{g}</span>)}</div>
            <div className="acts">
              <a className="a p" target="_blank" rel="noopener noreferrer"
                href={`https://www.google.com/maps/dir/?api=1&destination=${s.ll[0]},${s.ll[1]}`}>🧭 Directions</a>
              <button className="a s" onClick={() => alert('Phone numbers arrive with verified listings — prototype.')}>📞 Call</button>
            </div>
            <p className="note">Hours today: {fmt(s.open[0])} – {fmt(s.open[1])}</p>
            <div className="pgr">
              <button className="nv" onClick={() => select(nextIdx(cur, -1))}>‹</button>
              <div className="nx">UP NEXT<b>{SPOTS[nextIdx(cur, 1)].full}</b></div>
              <button className="nv" onClick={() => select(nextIdx(cur, 1))}>›</button>
            </div>
          </div>
        </>}
      </aside>
    </div>
  )
}

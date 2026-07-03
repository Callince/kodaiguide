import { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import L from 'leaflet'
import TopBar, { useHeaderBottom } from '../TopBar.jsx'
import { DB, CATCOLOR } from '../db.js'

const PLACES = DB.list('places')
const CATS = ['All', ...new Set(PLACES.map(p => p.cat))]

export default function Places() {
  const [filter, setFilter] = useState('All')
  const [cur, setCur] = useState(-1)
  const mapRef = useRef(null)
  const filterTop = useHeaderBottom()
  const match = p => filter === 'All' || p.cat === filter

  const icons = useMemo(() => PLACES.map((p, i) => L.divIcon({
    className: '',
    html: `<div class="pinwrap${match(p) ? '' : ' dim'}" style="--c:${CATCOLOR[p.cat]}">
      <div class="pin${i === cur ? ' is-active' : ''}" style="background-image:url('${p.photo}')"></div>
      <div class="tip">${p.name}</div></div>`,
    iconSize: [36, 36], iconAnchor: [18, 18],
  })), [cur, filter])

  const nextIdx = (i, d) => {
    for (let k = 1; k <= PLACES.length; k++) {
      const j = (i + d * k + PLACES.length * k) % PLACES.length
      if (match(PLACES[j])) return j
    }
    return i
  }
  const select = i => {
    setCur(i)
    const p = PLACES[i]
    mapRef.current?.flyTo([p.ll[0], p.ll[1] + (window.innerWidth > 760 ? 0.004 : 0)], 15, { duration: 1 })
  }
  const close = () => {
    setCur(-1)
    const vis = PLACES.filter(match)
    if (vis.length) mapRef.current?.flyToBounds(vis.map(p => p.ll), { padding: [70, 70], duration: 1 })
  }
  const pickFilter = c => {
    setFilter(c)
    const vis = PLACES.filter(p => c === 'All' || p.cat === c)
    if (vis.length) mapRef.current?.flyToBounds(vis.map(p => p.ll), { padding: [70, 70], duration: .8 })
  }
  useEffect(() => {
    const h = e => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') select(nextIdx(cur < 0 ? 0 : cur, 1))
      if (e.key === 'ArrowLeft') select(nextIdx(cur < 0 ? 0 : cur, -1))
    }
    addEventListener('keydown', h); return () => removeEventListener('keydown', h)
  })

  const p = cur >= 0 ? PLACES[cur] : null
  return (
    <div className="pg-map">
      <MapContainer ref={mapRef} className="mapbg" bounds={PLACES.map(x => x.ll)} boundsOptions={{ padding: [70, 70] }} zoomControl={false}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" attribution="© OSM · CARTO" />
        {PLACES.map((pl, i) =>
          <Marker key={pl.name} position={pl.ll} icon={icons[i]} eventHandlers={{ click: () => select(i) }} />)}
      </MapContainer>

      <TopBar float />
      <div className="filters fx" style={{ top: filterTop }}>
        {CATS.map(c =>
          <div key={c} className={'f' + (filter === c ? ' on' : '')} style={{ '--c': CATCOLOR[c] || '#101613' }}
            onClick={() => pickFilter(c)}>{c !== 'All' && <i />}{c}</div>)}
      </div>

      <div className="dock">
        {PLACES.map((pl, i) =>
          <div key={pl.name} className={'chip' + (i === cur ? ' is-active' : '') + (match(pl) ? '' : ' hide')} onClick={() => select(i)}>
            <div className="th" style={{ backgroundImage: `url('${pl.photo}')` }} />
            <b>{pl.name}</b>
          </div>)}
      </div>
      {cur < 0 && <div className="hint">Tap any photo-pin to open its story →</div>}

      <aside className={'panel' + (p ? ' open' : '')}>
        {p && <>
          <div className="ph tall" style={{ backgroundImage: `url('${p.photo}')` }}>
            <div className="shade" />
            <div className="num">{String(cur + 1).padStart(2, '0')} / {PLACES.length}</div>
            <button className="close" onClick={close}>✕</button>
            <div className="nm"><small>{p.cat}</small><h2>{p.name}</h2></div>
          </div>
          <div className="pbody">
            <p className="tagline">{p.tag}</p>
            <p className="desc">{p.desc}</p>
            <div className="ptags">{p.meta.map(m => <span key={m}>{m}</span>)}</div>
            <div className="acts">
              <a className="a p" target="_blank" rel="noopener noreferrer"
                href={`https://www.google.com/maps/dir/?api=1&destination=${p.ll[0]},${p.ll[1]}`}>🧭 Directions</a>
              <button className="a s" onClick={() => {
                navigator.share?.({ title: p.name, text: `${p.name} — ${p.tag} (KodaiGuide)` }).catch(() => {})
              }}>↗ Share</button>
            </div>
            <div className="pgr">
              <button className="nv" onClick={() => select(nextIdx(cur, -1))}>‹</button>
              <div className="nx">UP NEXT<b>{PLACES[nextIdx(cur, 1)].name}</b></div>
              <button className="nv" onClick={() => select(nextIdx(cur, 1))}>›</button>
            </div>
          </div>
        </>}
      </aside>
    </div>
  )
}

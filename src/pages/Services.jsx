import { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import L from 'leaflet'
import TopBar, { useHeaderBottom } from '../TopBar.jsx'
import { DB } from '../db.js'

const CATS = {
  toilets: { label: 'Restrooms', ic: '🚻', c: '#3b6ea3' },
  fuel: { label: 'Petrol', ic: '⛽', c: '#c2402a' },
  repair: { label: 'Mechanic', ic: '🔧', c: '#6e5843' },
  hospital: { label: 'Hospital', ic: '🏥', c: '#c0392b' },
  pharmacy: { label: 'Pharmacy', ic: '💊', c: '#0e7c66' },
  police: { label: 'Police', ic: '👮', c: '#2c3f56' },
  atm: { label: 'ATM', ic: '🏧', c: '#8b6fe0' },
  parking: { label: 'Parking', ic: '🅿️', c: '#5d6a61' },
  taxi: { label: 'Taxi', ic: '🚕', c: '#d99544' },
  charging: { label: 'EV Charge', ic: '🔌', c: '#15803d' },
  bus: { label: 'Bus Stand', ic: '🚌', c: '#9a6b1e' },
}
const FALLBACK = DB.list('services')
const TOWN = [10.2379, 77.4892]
const km = (a, b) => {
  const R = 6371, dLa = (b[0] - a[0]) * Math.PI / 180, dLo = (b[1] - a[1]) * Math.PI / 180
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * Math.sin(dLo / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}
const catOf = t => {
  const a = t.amenity || ''
  if (a === 'toilets') return 'toilets'
  if (a === 'fuel') return 'fuel'
  if (t.shop) return 'repair'
  if (a === 'hospital' || a === 'clinic') return 'hospital'
  if (a === 'pharmacy') return 'pharmacy'
  if (a === 'police') return 'police'
  if (a === 'atm') return 'atm'
  if (a === 'parking') return 'parking'
  if (a === 'taxi') return 'taxi'
  if (a === 'charging_station') return 'charging'
  if (a === 'bus_station') return 'bus'
  return null
}
const infoFrom = t => {
  const out = []
  if (t.fee === 'yes') out.push('Paid' + (t.charge ? ' · ' + t.charge : ''))
  if (t.fee === 'no') out.push('Free')
  if (t.opening_hours) out.push(t.opening_hours === '24/7' ? 'Open 24/7' : t.opening_hours)
  if (t.wheelchair === 'yes') out.push('♿ Accessible')
  return out
}
const QUERY = `[out:json][timeout:30];(
 node["amenity"~"toilets|fuel|hospital|clinic|pharmacy|police|atm|parking|charging_station|bus_station|taxi"](10.15,77.40,10.28,77.55);
 node["shop"~"car_repair|motorcycle_repair"](10.15,77.40,10.28,77.55);
 way["amenity"~"toilets|fuel|hospital|clinic|pharmacy|police|parking|bus_station"](10.15,77.40,10.28,77.55);
);out center 250;`

export default function Services() {
  const [items, setItems] = useState(null)
  const [status, setStatus] = useState('Loading live facility data from OpenStreetMap…')
  const [active, setActive] = useState('All')
  const [cur, setCur] = useState(-1)
  const [userLL, setUserLL] = useState(null)
  const mapRef = useRef(null)
  const filterTop = useHeaderBottom()

  useEffect(() => {
    fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(QUERY) })
      .then(r => r.json())
      .then(d => {
        let its = d.elements.map(e => {
          const tags = e.tags || {}; const cat = catOf(tags); if (!cat) return null
          const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon; if (lat == null) return null
          return { cat, name: tags.name || tags.brand || tags.operator || CATS[cat].label, ll: [lat, lon], info: infoFrom(tags) }
        }).filter(Boolean)
        if (!its.length) throw new Error('empty')
        Object.keys(CATS).forEach(k => {
          if (!its.some(it => it.cat === k)) its = its.concat(FALLBACK.filter(f => f.cat === k))
        })
        setItems(its)
        setStatus(its.length + ' facilities loaded · live from OpenStreetMap')
      })
      .catch(() => { setItems(FALLBACK); setStatus('Live data unavailable — showing saved facilities') })
  }, [])
  useEffect(() => {
    if (!items) return
    const t = setTimeout(() => setStatus(''), 3000); return () => clearTimeout(t)
  }, [items])

  const ITEMS = items || []
  const counts = useMemo(() => {
    const c = {}; ITEMS.forEach(it => c[it.cat] = (c[it.cat] || 0) + 1); return c
  }, [items])
  const show = it => active === 'All' || it.cat === active

  const icons = useMemo(() => ITEMS.map((it, i) => L.divIcon({
    className: '',
    html: `<div class="spin${i === cur ? ' is-active' : ''}" style="--c:${CATS[it.cat].c};display:${show(it) ? 'grid' : 'none'}" title="${it.name}">${CATS[it.cat].ic}</div>`,
    iconSize: [0, 0],
  })), [items, cur, active])

  const select = i => { setCur(i); mapRef.current?.flyTo(ITEMS[i].ll, 17, { duration: .8 }) }
  const pick = k => {
    const next = active === k || k === 'All' ? 'All' : k
    setActive(next)
    const vis = ITEMS.filter(it => next === 'All' || it.cat === next)
    if (vis.length && next !== 'All') mapRef.current?.flyToBounds(vis.map(it => it.ll), { padding: [60, 60], duration: .8, maxZoom: 16 })
  }
  const locate = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(pos => {
      const ll = [pos.coords.latitude, pos.coords.longitude]
      setUserLL(ll); mapRef.current?.flyTo(ll, 15, { duration: 1 })
    }, () => setStatus('Could not get your location'))
  }

  const it = cur >= 0 ? ITEMS[cur] : null
  const d = it ? km(userLL || TOWN, it.ll) : 0
  return (
    <div className="pg-map">
      <MapContainer ref={mapRef} className="mapbg" center={[10.234, 77.489]} zoom={15} zoomControl={false}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" attribution="© OSM · CARTO" />
        {ITEMS.map((x, i) =>
          <Marker key={i} position={x.ll} icon={icons[i]} eventHandlers={{ click: () => select(i) }} />)}
        {userLL && <Marker position={userLL} icon={L.divIcon({ className: '', html: '<div class="udot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] })} />}
      </MapContainer>

      <TopBar float />
      <div className="filters fx" style={{ top: filterTop }}>
        <div className={'f fill' + (active === 'All' ? ' on' : '')} style={{ '--c': '#101613' }} onClick={() => pick('All')}>
          <em>🗺</em>All <u>{ITEMS.length}</u></div>
        {Object.entries(CATS).map(([k, C]) => counts[k] ?
          <div key={k} className={'f fill' + (active === k ? ' on' : '')} style={{ '--c': C.c }} onClick={() => pick(k)}>
            <em>{C.ic}</em>{C.label} <u>{counts[k]}</u></div> : null)}
      </div>
      <button className={'locate' + (userLL ? ' on' : '')} title="Show my location" onClick={locate}>📍</button>
      {status && <div className="loading">{status}</div>}

      <aside className={'spanel' + (it ? ' open' : '')}>
        {it && <>
          <div className="sph" style={{ '--c': CATS[it.cat].c }}>
            <div className="big">{CATS[it.cat].ic}</div>
            <div><h2>{it.name}</h2><small>{CATS[it.cat].label}</small></div>
            <button className="close" onClick={() => setCur(-1)}>✕</button>
          </div>
          <div className="pb">
            <div className="row">
              <span>📏 {(d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(1) + ' km')}{userLL ? ' from you' : ' from bus stand'}</span>
              {(it.info.length ? it.info : ['No extra details on record']).map(x => <span key={x}>{x}</span>)}
            </div>
            <a className="nav-a" target="_blank" rel="noopener noreferrer"
              href={`https://www.google.com/maps/dir/?api=1&destination=${it.ll[0]},${it.ll[1]}`}>🧭 Navigate there</a>
            <p className="src">Live data © OpenStreetMap contributors</p>
          </div>
        </>}
      </aside>
    </div>
  )
}

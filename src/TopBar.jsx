import { useEffect, useRef, useState } from 'react'
import { NavLink, Link } from 'react-router-dom'

export const Logo = () => (
  <svg width="24" height="24" viewBox="0 0 120 120" aria-hidden="true">
    <defs><mask id="kgcut"><rect width="120" height="120" fill="#fff"/>
      <g transform="translate(60,52)"><g id="kgp"><ellipse cx="0" cy="-15" rx="7.4" ry="14" fill="#000"/></g>
        <use href="#kgp" transform="rotate(72)"/><use href="#kgp" transform="rotate(144)"/>
        <use href="#kgp" transform="rotate(216)"/><use href="#kgp" transform="rotate(288)"/></g></mask></defs>
    <path d="M60 6C35.7 6 16 25.2 16 49.4 16 82 60 114 60 114S104 82 104 49.4C104 25.2 84.3 6 60 6Z" fill="#0E7C66" mask="url(#kgcut)"/>
    <circle cx="60" cy="52" r="7.5" fill="#FFB246"/>
  </svg>
)

const WXCODES = {0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Fog',
  51:'Drizzle',61:'Rain',63:'Rain',65:'Heavy rain',80:'Showers',95:'Thunder'}

export function useWeather() {
  const [wx, setWx] = useState(null)
  useEffect(() => {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=10.238&longitude=77.489&current=temperature_2m,weather_code')
      .then(r => r.json())
      .then(d => setWx({ t: Math.round(d.current.temperature_2m), d: WXCODES[d.current.weather_code] || '—' }))
      .catch(() => {})
  }, [])
  return wx
}

export function userInitial() {
  try {
    const n = (JSON.parse(localStorage.getItem('kg-profile') || '{}').name || '').trim()
    if (n && n !== 'Traveller') return n[0].toUpperCase()
  } catch { /* fresh visitor */ }
  return '👤'
}

const LINKS = [
  ['/places', 'Places'], ['/stay', 'Stay'], ['/food', 'Food'], ['/drivers', 'Drivers'], ['/services', 'Services'],
]

export default function TopBar({ float = false, trip = true }) {
  const wx = useWeather()
  const ref = useRef(null)
  return (
    <div ref={ref} className={'topbar ' + (float ? 'float' : 'solid')}>
      <Link className="logo" to="/"><Logo />Kodai<b>Guide</b></Link>
      <nav className="pillnav">
        {LINKS.map(([to, label]) =>
          <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'on' : ''}>{label}</NavLink>)}
      </nav>
      <div className={'wx' + (wx ? ' on' : '')}>{wx && <><b>{wx.t}°C</b><span>{wx.d} · Kodaikanal</span></>}</div>
      {trip && <Link className="trip" to="/planner">🧭 Plan my trip</Link>}
      <NavLink to="/profile" className={({ isActive }) => 'me' + (isActive ? ' on' : '')} title="My profile">
        {userInitial()}
      </NavLink>
    </div>
  )
}

/* Filter capsules sit just below the header, whatever height it wraps to */
export function useHeaderBottom() {
  const [top, setTop] = useState(120)
  useEffect(() => {
    const tb = document.querySelector('.topbar')
    if (!tb) return
    const place = () => setTop(tb.getBoundingClientRect().bottom + 8)
    place()
    const ro = new ResizeObserver(place)
    ro.observe(tb)
    window.addEventListener('resize', place)
    return () => { ro.disconnect(); window.removeEventListener('resize', place) }
  }, [])
  return top
}

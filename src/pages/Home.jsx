import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import TopBar from '../TopBar.jsx'
import { DB } from '../db.js'

const PLACES = DB.list('places')
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = matchMedia('(pointer: fine)').matches

/* 3D tilt + glare */
function Tilt({ children, className, ...rest }) {
  const ref = useRef(null)
  const move = e => {
    if (reduced || !finePointer) return
    const el = ref.current, r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
    el.style.transform = `perspective(900px) rotateY(${(px - .5) * 10}deg) rotateX(${(.5 - py) * 8}deg) scale(1.03)`
    el.style.setProperty('--gx', px * 100 + '%'); el.style.setProperty('--gy', py * 100 + '%')
  }
  return (
    <a ref={ref} className={'tilt ' + className} {...rest}
      onPointerMove={move} onPointerLeave={() => { ref.current.style.transform = '' }}>
      {children}<div className="gl" />
    </a>)
}

/* one rotating collage tile */
function CollageTile({ start, onOpen }) {
  const [idx, setIdx] = useState(start)
  const [front, setFront] = useState(0)
  const [imgs, setImgs] = useState([PLACES[start].photo, ''])
  useEffect(() => {
    const iv = setInterval(() => {
      setIdx(i => {
        const next = (i + 1) % PLACES.length
        setImgs(cur => { const c = [...cur]; c[front ? 0 : 1] = PLACES[next].photo; return c })
        setFront(f => 1 - f)
        return next
      })
    }, 6000 + start * 400)
    return () => clearInterval(iv)
  }, [front, start])
  const p = PLACES[idx]
  return (
    <Tilt className="" href="#gal" onClick={e => { e.preventDefault(); onOpen(idx) }}>
      <img src={imgs[0]} alt="" className={front === 0 ? 'show' : ''} style={{ zIndex: front === 0 ? 2 : 1 }} />
      <img src={imgs[1]} alt="" className={front === 1 ? 'show' : ''} style={{ zIndex: front === 1 ? 2 : 1 }} />
      <em>{p.name}</em>
    </Tilt>)
}

export default function Home() {
  const [gal, setGal] = useState(-1)
  const gshow = i => setGal((i + PLACES.length) % PLACES.length)
  useEffect(() => {
    const h = e => {
      if (gal < 0) return
      if (e.key === 'Escape') setGal(-1)
      if (e.key === 'ArrowLeft') gshow(gal - 1)
      if (e.key === 'ArrowRight') gshow(gal + 1)
    }
    addEventListener('keydown', h); return () => removeEventListener('keydown', h)
  }, [gal])
  useEffect(() => { document.body.style.overflow = gal >= 0 ? 'hidden' : '' }, [gal])

  const rail = [0, 1, 2, 3, 10, 11, 13, 9]
  const gp = gal >= 0 ? PLACES[gal] : null
  return (
    <div className="pg-home">
      <TopBar trip={false} />
      <div className="wrap">
        <section className="hero">
          <div className="sprigs" aria-hidden="true">
            <img className="wm" src="/kurinji.webp" alt="" />
            {[['6%', '15s', '0s'], ['22%', '18s', '4s'], ['38%', '13s', '8s'], ['51%', '20s', '2s'], ['12%', '16s', '11s']].map(([l, d, dl], i) =>
              <i key={i} className="petal" style={{ left: l, '--d': d, '--dl': dl }} />)}
          </div>
          <div>
            <small className="kick">The land of the Neelakurinji</small>
            <h1>Everything Kodaikanal,<br /><em>in one app.</em></h1>
            <p>Explore misty viewpoints, book verified stays, hire trusted local drivers for your own car, and eat where the locals eat — from planning the trip until you're home.</p>
            <div className="cta">
              <Link className="b p" to="/places">🗺 Start exploring</Link>
              <Link className="b s" to="/planner">🧭 Plan my trip</Link>
            </div>
            <div className="kchip"><span className="kb"><img src="/kurinji.webp" alt="Neelakurinji" /></span>
              <span><b>Neelakurinji</b> — paints these hills blue once every 12 years. <u>Last bloom 2018 · next expected 2030</u></span></div>
          </div>
          <div className="collage">
            {[0, 4, 8, 12].map(s => <CollageTile key={s} start={s} onOpen={gshow} />)}
          </div>
          <button className="cue" onClick={() => document.querySelector('.doors').scrollIntoView({ behavior: 'smooth' })}>↓</button>
        </section>

        <div className="doors">
          <Link className="door" to="/places"><div className="ic" style={{ '--g': 'linear-gradient(135deg,#0e7c66,#134e40)' }}>🗺</div>
            <h3>Explore places</h3><p>{PLACES.length} attractions on a live map — viewpoints, falls, caves and villages, with photos and stories.</p><span>Open the map →</span></Link>
          <Link className="door" to="/stay"><div className="ic" style={{ '--g': 'linear-gradient(135deg,#3b6ea3,#1c3a5e)' }}>🏡</div>
            <h3>Book your stay</h3><p>Verified hotels, homestays, villas and camps with transparent nightly prices on the map.</p><span>See stays →</span></Link>
          <Link className="door" to="/food"><div className="ic" style={{ '--g': 'linear-gradient(135deg,#c06a35,#6e3a18)' }}>🍛</div>
            <h3>Eat like a local</h3><p>Live open-now status, must-try dishes and a pure-veg filter across the town's best kitchens.</p><span>Find food →</span></Link>
          <Link className="door" to="/drivers"><div className="ic" style={{ '--g': 'linear-gradient(135deg,#8b6fe0,#4a3a80)' }}>🚗</div>
            <h3>Hire a local driver</h3><p>Background-verified locals who drive your own vehicle on the ghat roads. Unique to KodaiGuide.</p><span>Meet drivers →</span></Link>
        </div>

        <div className="sechd"><div><h2>Traveller favourites</h2>
          <p className="secsub">The places everyone comes for — tap any to open the gallery. Best months: April–June &amp; September–October.</p></div>
          <Link to="/places">All {PLACES.length} places →</Link></div>
        <div className="rail">
          {rail.map(i => { const p = PLACES[i]; return (
            <Tilt key={i} className="pc" href="#gal" onClick={e => { e.preventDefault(); gshow(i) }}>
              <img src={p.photo} alt={p.name} loading="lazy" />
              <div className="sh" /><div className="tx"><small>{p.cat}</small><b>{p.name}</b></div>
            </Tilt>)})}
        </div>

        <section className="dstrip">
          <div>
            <small>Only on KodaiGuide</small>
            <h2>Hairpin bends and fog?<br /><em>Let a local take your wheel.</em></h2>
            <p>Our verified drivers grew up on these roads. They drive your own car — manual, automatic or SUV — so your family travels in the vehicle they trust, with a driver who knows every bend.</p>
            <Link className="b p" to="/drivers">Browse verified drivers →</Link>
          </div>
          <div className="faces">
            {DB.list('drivers').slice(0, 3).map(d =>
              <div key={d.name} className="face"><img src={d.photo} alt="" />
                <div><b>{d.name}</b><small>★ {d.rating} · {d.trips} trips · {d.yrs} yrs on the ghats</small></div></div>)}
          </div>
        </section>

        <div className="sos"><b>🚨 Emergency, one tap away:</b>
          <a href="tel:112">112 All-in-one</a><a href="tel:108">108 Ambulance</a>
          <a href="tel:100">100 Police</a><a href="tel:1073">1073 Road help</a>
        </div>
      </div>

      <footer>
        © 2026 KodaiGuide · <Link to="/login">Sign in</Link> · Partner: <Link to="/partner/stay">list your property</Link> ·{' '}
        <Link to="/partner/driver">drive with us</Link> · <Link to="/admin">Admin</Link> ·{' '}
        Photos: <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> contributors
        <span>Plan • Stay • Explore • Navigate • Experience</span>
      </footer>

      <div className={'gal' + (gp ? ' on' : '')} onClick={e => { if (e.target.classList.contains('gal')) setGal(-1) }}>
        {gp && <figure>
          <div className="frame">
            <div className="cnt">{String(gal + 1).padStart(2, '0')} / {PLACES.length}</div>
            <button className="x" onClick={() => setGal(-1)}>✕</button>
            <div className="nav prv" onClick={() => gshow(gal - 1)}>‹</div>
            <div className="nav nxt" onClick={() => gshow(gal + 1)}>›</div>
            <img src={gp.photo} alt={gp.name} />
          </div>
          <div className="cap">
            <div><small>{gp.cat}</small><b>{gp.name}</b><p>{gp.tag}</p></div>
            <Link className="mapgo" to="/places">View on map →</Link>
          </div>
        </figure>}
      </div>
    </div>
  )
}

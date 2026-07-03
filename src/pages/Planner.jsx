import { useState } from 'react'
import { Link } from 'react-router-dom'
import TopBar from '../TopBar.jsx'
import { DB } from '../db.js'

const PLACES = DB.list('places')
const LUNCH = {
  budget: ['Muncheez — bun-butter-jam by the lake', 'Pastry Corner — puffs & doughnuts', 'Mahalakshmi Mess — banana-leaf meals'],
  comfort: ['Astoria Veg — thali & ghee dosa', 'Tava — veg biryani', 'Cloud Street Cafe — wood-fired pizza'],
  premium: ['Ten Degrees — grilled trout', 'Cloud Street Cafe — brunch', "Altaf's Cafe — cliffside shakshuka"],
}
const STAYREC = {
  budget: { n: 'Vattakanal Backpackers', p: '₹650/n · dorms, cafe, trek base' },
  comfort: { n: 'Misty Pines Homestay', p: '₹2,800/n · home food, bonfire, beside Pine Forest' },
  premium: { n: 'The Carlton', p: '₹14,500/n · lakefront luxury, spa' },
}
const DRIVERREC = {
  family: { n: 'Murugan S.', p: '★ 4.9 · ghat-road expert, senior-friendly' },
  seniors: { n: 'Murugan S.', p: '★ 4.9 · patient, senior-friendly' },
  couple: { n: 'Karthik R.', p: '★ 4.8 · sunrise runs & photo spots' },
  friends: { n: 'Selvam P.', p: '★ 4.7 · treks & Berijam permits' },
  solo: { n: 'Ganesh V.', p: '★ 4.5 · honest budget trips' },
}
const GROUPTIP = {
  family: 'Paced for kids — boating slot at the lake, no long treks.',
  seniors: 'Gentle pace — short walks, more viewpoints, driver recommended.',
  couple: 'Includes a sunset slot every evening.',
  friends: 'Adventure-leaning — caves and forest roads in.',
  solo: 'Flexible — everything reachable by shared taxi or one driver-day.',
}
const SLOTS = ['9:00', '11:30', '15:30']
const dist = (a, b) => Math.hypot(a.ll[0] - b.ll[0], a.ll[1] - b.ll[1])

function build({ days, group, likes }) {
  let pool = PLACES.filter(p => likes.has(p.cat))
  const need = days * 3
  if (pool.length < need) pool = pool.concat(PLACES.filter(p => !pool.includes(p)).slice(0, need - pool.length))
  if (group === 'seniors') pool = pool.filter(p => !/Perumal|Dolphin/.test(p.name))
  pool = pool.slice(0, need)
  const route = []; let curr = PLACES[0]; const rest = [...pool]
  while (rest.length) { rest.sort((a, b) => dist(curr, a) - dist(curr, b)); curr = rest.shift(); route.push(curr) }
  return Array.from({ length: days }, (_, d) => route.slice(d * 3, d * 3 + 3))
}

const OptRow = ({ label, opts, value, set, multi }) => (
  <div className="q"><label>{label}</label>
    <div className="opts">
      {opts.map(([v, txt]) =>
        <div key={v} className={'opt' + ((multi ? value.has(v) : value === v) ? ' on' : '')}
          onClick={() => multi
            ? set(prev => { const n = new Set(prev); n.has(v) ? n.delete(v) : n.add(v); return n })
            : set(v)}>{txt}</div>)}
    </div></div>)

export default function Planner() {
  const [days, setDays] = useState('2')
  const [group, setGroup] = useState('family')
  const [budget, setBudget] = useState('comfort')
  const [likes, setLikes] = useState(new Set(['Viewpoint', 'Lake']))
  const [plan, setPlan] = useState(null)
  const [saved, setSaved] = useState(false)

  const go = () => {
    if (!likes.size) { alert('Pick at least one interest ✨'); return }
    setPlan(build({ days: +days, group, likes }))
    setSaved(false)
    setTimeout(() => document.querySelector('.plan')?.scrollIntoView({ behavior: 'smooth' }), 60)
  }
  const s = STAYREC[budget], dr = DRIVERREC[group]
  return (
    <div className="pg-plan">
      <TopBar trip={false} />
      <div className="wrap">
        <div className="hero">
          <small>Trip planner</small>
          <h1>Tell us your trip.<br /><em>We'll draw the route.</em></h1>
          <p>Four quick questions — the planner clusters the right places by geography so you never criss-cross the hills, and slots in food, a stay and a driver to match.</p>
        </div>
        <div className="wiz">
          <OptRow label="How many days?" value={days} set={setDays}
            opts={[['1', '1 day'], ['2', '2 days'], ['3', '3 days'], ['4', '4 days']]} />
          <OptRow label="Who's coming?" value={group} set={setGroup}
            opts={[['family', '👨‍👩‍👧 Family'], ['couple', '💑 Couple'], ['friends', '🎒 Friends'], ['solo', '🚶 Solo'], ['seniors', '🧓 With seniors']]} />
          <OptRow label="Budget?" value={budget} set={setBudget}
            opts={[['budget', '₹ Budget'], ['comfort', '₹₹ Comfort'], ['premium', '₹₹₹ Premium']]} />
          <OptRow label="What do you love? (pick any)" value={likes} set={setLikes} multi
            opts={[['Viewpoint', '🌄 Viewpoints'], ['Waterfall', '💦 Waterfalls'], ['Lake', '🚣 Lakes'], ['Cave', '🕳 Caves'],
              ['Forest', '🌲 Forests'], ['Village', '🏘 Villages'], ['Temple', '🛕 Temples'], ['Park', '🌷 Gardens']]} />
          <button className="gobig" onClick={go}>✨ Build my itinerary</button>
        </div>

        {plan && <div className="plan">
          <div className="planhd">
            <h2>Your {days}-day Kodaikanal plan</h2>
            <div className="tools">
              <div className="tool" onClick={() => print()}>🖨 Print / PDF</div>
              <div className="tool" onClick={() => { localStorage.setItem('kg-plan', JSON.stringify(plan.map(d => d.map(p => p.name)))); setSaved(true) }}>
                {saved ? '✓ Saved to profile' : '♥ Save plan'}</div>
            </div>
          </div>
          <p className="plansub">{GROUPTIP[group]}</p>
          {plan.map((stops, d) =>
            <div className="dayblk" key={d}>
              <div className="dayhd"><b>Day {d + 1}</b><small>{stops.length} stops · lunch built in</small></div>
              {stops.map((p, i) => <div key={p.name}>
                <div className="stop"><span className="tm">{SLOTS[i]}</span>
                  <img src={p.photo} alt="" loading="lazy" />
                  <div><b>{p.name}</b><small>{p.tag}{i === 2 && group === 'couple' ? ' · 17:45 — stay for sunset here 🌇' : ''}</small></div>
                </div>
                {i === 1 && <div className="stop meal"><span className="tm">13:00</span><div className="ic">🍽</div>
                  <div><b>Lunch</b><small>{LUNCH[budget][d % 3]}</small></div></div>}
              </div>)}
            </div>)}
          <div className="recs">
            <div className="reccard"><small>Where to stay</small><b>{s.n}</b><p>{s.p}</p><Link to="/stay">Book on the Stay map →</Link></div>
            <div className="reccard"><small>Your driver</small><b>{dr.n}</b><p>{dr.p} · drives your own car on every route above.</p><Link to="/drivers">View profile &amp; book →</Link></div>
          </div>
          <p className="note">Generated from KodaiGuide's verified place data · timings are suggestions — check hours &amp; permits on each place page.</p>
        </div>}
      </div>
    </div>
  )
}

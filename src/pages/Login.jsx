import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Login() {
  const [mode, setMode] = useState('in')
  const [name, setName] = useState(''); const [email, setEmail] = useState('')
  const [pass, setPass] = useState(''); const [phone, setPhone] = useState('')
  const [done, setDone] = useState(null)
  const up = mode === 'up'

  const submit = e => {
    e.preventDefault()
    const P = JSON.parse(localStorage.getItem('kg-profile') || '{}')
    P.email = email.trim()
    if (up && name.trim()) P.name = name.trim()
    if (up && phone.trim()) P.phone = phone.trim()
    if (!P.name) P.name = P.email.split('@')[0]
    localStorage.setItem('kg-profile', JSON.stringify(P))
    setDone(P.name)
  }
  return (
    <div className="pg-login">
      <Link className="backlink" to="/">← Home</Link>
      <div className="auth">
        <div className="hd">
          <img src="/kurinji.webp" alt="" />
          <div className="alogo"><span>🌸</span>Kodai<b>Guide</b></div>
          <h1>{up ? 'Join the hills.' : 'Welcome back, traveller.'}</h1>
          <p>{up ? 'Free account — save places, book stays, earn rewards.' : 'Your trips, saves and rewards — one sign-in away.'}</p>
        </div>
        <div className="authtabs">
          <div className={'tab' + (!up ? ' on' : '')} onClick={() => setMode('in')}>Sign in</div>
          <div className={'tab' + (up ? ' on' : '')} onClick={() => setMode('up')}>Create account</div>
        </div>
        <form onSubmit={submit}>
          {up && <div className="fld"><label>Full name</label>
            <input required placeholder="Your name" value={name} onChange={e => setName(e.target.value)} /></div>}
          <div className="fld"><label>Email</label>
            <input type="email" required placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} /></div>
          <div className="fld"><label>Password</label>
            <input type="password" required minLength={6} placeholder="••••••••" value={pass} onChange={e => setPass(e.target.value)} /></div>
          {up && <div className="fld"><label>Phone (optional)</label>
            <input type="tel" placeholder="+91 …" value={phone} onChange={e => setPhone(e.target.value)} /></div>}
          <button className="gobig">{up ? 'Create my account' : 'Sign in'}</button>
          <p className="alt">Partner instead? <Link to="/partner/stay">List a property</Link> · <Link to="/partner/driver">Drive with us</Link></p>
        </form>
        <div className={'adone' + (done ? ' on' : '')}>
          {done && <div>
            <div className="tick">✓</div>
            <b>{up ? 'Account created' : 'Signed in'}</b>
            <p>{up ? `Welcome to the hills, ${done} — 100 reward points added.` : `Welcome back, ${done}.`}</p>
            <Link to="/">Start exploring →</Link>
          </div>}
        </div>
      </div>
    </div>
  )
}

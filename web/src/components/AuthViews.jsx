import React, { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Camera,
  Car,
  Check,
  Eye,
  EyeOff,
  Laptop,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  User,
  Users
} from 'lucide-react'
import { loginUser, signupUser } from '../api'

const LANDING_CATEGORIES = [
  { label: 'Cars', icon: Car },
  { label: 'Bikes', icon: Bike },
  { label: 'Laptops', icon: Laptop },
  { label: 'Cameras', icon: Camera },
  { label: 'Phones', icon: Smartphone },
  { label: 'Fashion', icon: Shirt }
]

const LANDING_STEPS = [
  {
    icon: MapPin,
    title: 'Discover Nearby',
    desc: 'Filter verified listings by city and category to find exactly what you need.'
  },
  {
    icon: MessageCircle,
    title: 'Chat with Owners',
    desc: 'Message owners directly to confirm availability, pickup details, and multi-day rates.'
  },
  {
    icon: ShieldCheck,
    title: 'List & Earn',
    desc: 'Turn idle gear, vehicles, or gadgets into daily income in under a minute.'
  }
]

export function AuthViews({ onLoginSuccess }) {
  const [mode, setMode] = useState('splash') // 'splash' | 'welcome' | 'login' | 'signup'
  const [email, setEmail] = useState(() => localStorage.getItem('renty_remember_email') || '')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [gender, setGender] = useState('Male')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [infoMsg, setInfoMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  useEffect(() => {
    if (mode !== 'splash') return
    const timer = setTimeout(() => {
      setMode('welcome')
    }, 1500)
    return () => clearTimeout(timer)
  }, [mode])

  const switchMode = (nextMode) => {
    setError('')
    setInfoMsg('')
    setSuccessMsg('')
    setShowPass(false)
    setMode(nextMode)
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setInfoMsg('')
    setSuccessMsg('')
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required')
      return
    }
    setLoading(true)
    try {
      const res = await loginUser(email.trim(), password)
      if (res.status && res.user) {
        if (rememberMe) {
          localStorage.setItem('renty_remember_email', email.trim())
        } else {
          localStorage.removeItem('renty_remember_email')
        }
        onLoginSuccess(res.user)
      } else {
        setError(res.message || 'Login failed')
      }
    } catch {
      setError('Could not reach backend server. Make sure XAMPP Apache/MySQL is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')
    setInfoMsg('')
    setSuccessMsg('')
    if (!fullName.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      setError('All fields are required')
      return
    }
    setLoading(true)
    try {
      const res = await signupUser({
        full_name: fullName.trim(),
        email: email.trim(),
        phone_number: phone.trim(),
        gender,
        password
      })
      if (res.status) {
        setSuccessMsg('Account created! Please sign in.')
        setMode('login')
      } else {
        setError(res.message || 'Signup failed')
      }
    } catch {
      setError('Could not reach backend server. Make sure XAMPP Apache/MySQL is running.')
    } finally {
      setLoading(false)
    }
  }

  if (mode === 'splash') {
    return (
      <div
        className="splash-screen"
        role="button"
        tabIndex={0}
        aria-label="Skip splash screen"
        onClick={() => switchMode('welcome')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') switchMode('welcome')
        }}
      >
        <div className="splash-circle">
          <img src="/assets/logo.png" alt="Renty logo" className="splash-logo" />
        </div>
        <h1 className="splash-title">Renty</h1>
        <p className="splash-subtitle">Smart Product Rentals</p>
      </div>
    )
  }

  if (mode === 'welcome') {
    return (
      <div className="welcome-hero">
        <div className="landing-container">
          <header className="glass-pill landing-nav">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src="/assets/logo.png"
                alt="Renty"
                style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }}
              />
              <span style={{ fontSize: 19, fontWeight: 800, letterSpacing: '-0.02em' }}>Renty</span>
            </div>

            <nav className="landing-nav-links" aria-label="Landing navigation">
              <a href="#categories">Categories</a>
              <a href="#how-it-works">How it works</a>
            </nav>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: '9px 16px' }}
                onClick={() => switchMode('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ padding: '9px 18px', fontSize: 14 }}
                onClick={() => switchMode('signup')}
              >
                Get Started
              </button>
            </div>
          </header>

          <section className="landing-hero-grid">
            <div>
              <div className="landing-badge">
                <Sparkles size={14} />
                Local Peer-to-Peer Rentals
              </div>
              <h1 className="landing-title">
                Rent anything nearby, <span>without buying it.</span>
              </h1>
              <p className="landing-subtitle">
                Discover cars, cameras, laptops, and everyday essentials from verified owners across Chennai, Thiruvallur, Vellore, and Kanchipuram.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
                <button type="button" className="btn-primary" onClick={() => switchMode('login')}>
                  Get Started
                  <ArrowRight size={17} />
                </button>
                <button type="button" className="btn-secondary" onClick={() => switchMode('signup')}>
                  Create Free Account
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <ShieldCheck size={16} color="var(--accent-start)" />
                  Verified Owners
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <MessageCircle size={16} color="var(--accent-start)" />
                  Instant Direct Chat
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <MapPin size={16} color="var(--accent-start)" />
                  4+ Cities Active
                </span>
              </div>
            </div>

            <div className="landing-visual">
              <div className="landing-visual-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: 16 }}>Welcome to Renty</span>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: 'var(--accent-start)',
                      background: 'var(--accent-soft)',
                      padding: '4px 10px',
                      borderRadius: 999
                    }}
                  >
                    Web &amp; iOS Sync
                  </span>
                </div>
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', lineHeight: 1.5 }}>
                  Seamless daily rentals, transparent ₹/day pricing, and instant owner messaging in one place.
                </p>
              </div>
            </div>
          </section>

          <section id="categories" style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Popular Categories</h2>
            <div className="landing-cat-grid">
              {LANDING_CATEGORIES.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => switchMode('login')}
                  className="glass-card"
                  style={{
                    padding: '18px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                    cursor: 'pointer',
                    color: 'var(--ink-primary)',
                    fontWeight: 700,
                    fontSize: 14
                  }}
                >
                  <span
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 14,
                      background: 'var(--accent-soft)',
                      color: 'var(--accent-start)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Icon size={20} />
                  </span>
                  {label}
                </button>
              ))}
            </div>
          </section>

          <section id="how-it-works">
            <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>How Renty Works</h2>
            <div className="landing-section-grid">
              {LANDING_STEPS.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="glass-card" style={{ padding: 24 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      background: 'linear-gradient(135deg, var(--accent-start), var(--accent-end))',
                      color: '#fff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 14
                    }}
                  >
                    <Icon size={21} />
                  </div>
                  <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>{title}</h3>
                  <p style={{ fontSize: 14, color: 'var(--ink-secondary)', lineHeight: 1.55 }}>{desc}</p>
                </div>
              ))}
            </div>
          </section>

          <footer
            style={{
              textAlign: 'center',
              paddingTop: 12,
              fontSize: 13,
              color: 'var(--ink-secondary)'
            }}
          >
            © {new Date().getFullYear()} Renty · Smart Product Rentals across Web &amp; iOS
          </footer>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-split-wrapper">
      <div className="auth-split-card">
        <div className="auth-brand-panel">
          <button
            type="button"
            onClick={() => switchMode('welcome')}
            style={{
              alignSelf: 'flex-start',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(255,255,255,0.16)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: 999,
              padding: '7px 14px',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={15} />
            Back to Home
          </button>

          <div>
            <img
              src="/assets/logo.png"
              alt="Renty"
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid rgba(255,255,255,0.85)',
                marginBottom: 16
              }}
            />
            <h2 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.2, marginBottom: 10 }}>
              Rent smarter with Renty
            </h2>
            <p style={{ fontSize: 14.5, color: 'rgba(255,255,255,0.82)', lineHeight: 1.6, marginBottom: 20 }}>
              Access thousands of local listings, chat directly with owners, and manage your rentals from web or iOS.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5, color: 'rgba(255,255,255,0.9)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Check size={15} /> Verified local community
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Check size={15} /> Flexible daily pricing
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Check size={15} /> Instant owner messaging
              </span>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <button
              type="button"
              onClick={() => switchMode(mode === 'signup' ? 'login' : 'welcome')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                background: 'rgba(255,255,255,0.85)',
                border: '1px solid rgba(210,218,238,0.9)',
                borderRadius: 999,
                padding: '6px 12px',
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--ink-secondary)',
                cursor: 'pointer'
              }}
            >
              <ArrowLeft size={14} />
              Back
            </button>

            <div style={{ display: 'inline-flex', background: 'rgba(210,218,238,0.35)', padding: 4, borderRadius: 999 }}>
              <button
                type="button"
                onClick={() => switchMode('login')}
                style={{
                  border: 'none',
                  borderRadius: 999,
                  padding: '6px 14px',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: mode === 'login' ? '#fff' : 'transparent',
                  color: mode === 'login' ? 'var(--accent-start)' : 'var(--ink-secondary)'
                }}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                style={{
                  border: 'none',
                  borderRadius: 999,
                  padding: '6px 14px',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: mode === 'signup' ? '#fff' : 'transparent',
                  color: mode === 'signup' ? 'var(--accent-start)' : 'var(--ink-secondary)'
                }}
              >
                Sign Up
              </button>
            </div>
          </div>

          <div style={{ marginBottom: 22 }}>
            <h2 style={{ fontSize: 26, fontWeight: 800 }}>
              {mode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h2>
            <p style={{ color: 'var(--ink-secondary)', fontSize: 14, marginTop: 4 }}>
              {mode === 'login' ? 'Sign in to your Renty account' : 'Join Renty to list and rent items'}
            </p>
          </div>

          {error && (
            <div role="alert" style={{ background: 'rgba(239,68,68,0.12)', color: '#dc2626', padding: '10px 14px', borderRadius: 12, fontSize: 13, marginBottom: 14 }}>
              {error}
            </div>
          )}
          {infoMsg && (
            <div role="status" style={{ background: 'rgba(79,70,229,0.10)', color: 'var(--accent-start)', padding: '10px 14px', borderRadius: 12, fontSize: 13, marginBottom: 14 }}>
              {infoMsg}
            </div>
          )}
          {successMsg && (
            <div role="status" style={{ background: 'rgba(34,197,94,0.14)', color: '#15803d', padding: '10px 14px', borderRadius: 12, fontSize: 13, marginBottom: 14 }}>
              {successMsg}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ position: 'relative' }}>
                <Mail size={17} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--accent-start)' }} />
                <input
                  className="glass-input"
                  style={{ paddingLeft: 42 }}
                  type="email"
                  autoComplete="email"
                  aria-label="Email address"
                  placeholder="Email / Phone Number"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <Lock size={17} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--accent-start)' }} />
                <input
                  className="glass-input"
                  style={{ paddingLeft: 42, paddingRight: 42 }}
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  aria-label="Password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: 13, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-secondary)' }}
                >
                  {showPass ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                <button
                  type="button"
                  onClick={() => setRememberMe(!rememberMe)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--ink-secondary)'
                  }}
                >
                  <span
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 6,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: rememberMe ? 'var(--accent-start)' : '#ffffff',
                      border: `1px solid ${rememberMe ? 'var(--accent-start)' : 'rgba(150,160,185,0.6)'}`,
                      color: '#ffffff'
                    }}
                  >
                    {rememberMe && <Check size={12} strokeWidth={3} />}
                  </span>
                  Remember Me
                </button>

                <button
                  type="button"
                  onClick={() => setInfoMsg('Please contact support or create a new account if you forgot your password.')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-start)',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Forgot Password?
                </button>
              </div>

              <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: 6 }}>
                {loading ? 'Signing in...' : 'Login'}
              </button>

              <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--ink-secondary)', marginTop: 8 }}>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-start)', fontWeight: 700, cursor: 'pointer' }}
                >
                  Sign Up
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ position: 'relative' }}>
                <User size={17} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--accent-start)' }} />
                <input
                  className="glass-input"
                  style={{ paddingLeft: 42 }}
                  autoComplete="name"
                  aria-label="Full Name"
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <Mail size={17} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--accent-start)' }} />
                <input
                  className="glass-input"
                  style={{ paddingLeft: 42 }}
                  type="email"
                  autoComplete="email"
                  aria-label="Email Address"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <Phone size={17} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--accent-start)' }} />
                <input
                  className="glass-input"
                  style={{ paddingLeft: 42 }}
                  type="tel"
                  autoComplete="tel"
                  aria-label="Phone Number"
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <Users size={17} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--accent-start)', pointerEvents: 'none' }} />
                <select
                  className="glass-input"
                  style={{ paddingLeft: 42 }}
                  aria-label="Gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div style={{ position: 'relative' }}>
                <Lock size={17} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--accent-start)' }} />
                <input
                  className="glass-input"
                  style={{ paddingLeft: 42, paddingRight: 42 }}
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  aria-label="Password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: 13, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-secondary)' }}
                >
                  {showPass ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>

              <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: 6 }}>
                {loading ? 'Creating account...' : 'Sign Up'}
              </button>

              <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--ink-secondary)', marginTop: 6 }}>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-start)', fontWeight: 700, cursor: 'pointer' }}
                >
                  Login
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import { ArrowLeft, Check, Eye, EyeOff, Lock, Mail, Phone, User, Users } from 'lucide-react'
import { loginUser, signupUser } from '../api'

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
    }, 2000)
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
        <div style={{ marginTop: 12 }}>
          <img
            src="/assets/logo.png"
            alt="Renty"
            style={{
              width: 112,
              height: 112,
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2.5px solid rgba(255,255,255,0.88)',
              boxShadow: '0 12px 28px rgba(0,0,0,0.28)'
            }}
          />
        </div>

        <div className="welcome-card">
          <h1 style={{ fontSize: 30, fontWeight: 800, marginBottom: 10, color: 'var(--ink-primary)' }}>
            Welcome to Renty
          </h1>
          <p style={{ color: 'var(--ink-secondary)', fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
            Discover your next rental nearby. Seamless booking, verified owners, and instant chat in one place.
          </p>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={() => switchMode('login')}
          >
            Get Started
          </button>
          <p style={{ marginTop: 14, fontSize: 13.5, color: 'var(--ink-secondary)' }}>
            New to Renty?{' '}
            <button
              type="button"
              onClick={() => switchMode('signup')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent-start)',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Create an Account
            </button>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="glass-card" style={{ maxWidth: 440, width: '100%', padding: 32, position: 'relative' }}>
        <button
          type="button"
          onClick={() => switchMode(mode === 'signup' ? 'login' : 'welcome')}
          aria-label="Go back"
          style={{
            position: 'absolute',
            left: 20,
            top: 20,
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
          <ArrowLeft size={15} />
          Back
        </button>

        <div style={{ textAlign: 'center', marginBottom: 24, marginTop: 12 }}>
          <img
            src="/assets/logo.png"
            alt="Renty"
            style={{
              width: 88,
              height: 88,
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2px solid #fff',
              boxShadow: '0 10px 24px rgba(79,70,229,0.18)',
              marginBottom: 14
            }}
          />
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
  )
}

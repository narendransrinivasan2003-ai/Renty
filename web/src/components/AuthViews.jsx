import React, { useState } from 'react'
import { Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react'
import { loginUser, signupUser } from '../api'

export function AuthViews({ onLoginSuccess }) {
  const [mode, setMode] = useState('welcome') // 'welcome' | 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [gender, setGender] = useState('Male')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')
    if (!email.trim() || !password.trim()) {
      setError('Email and password are required')
      return
    }
    setLoading(true)
    try {
      const res = await loginUser(email.trim(), password)
      if (res.status && res.user) {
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

  if (mode === 'welcome') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <div className="glass-card" style={{ maxWidth: 460, width: '100%', padding: 36, textAlign: 'center' }}>
          <img
            src="/assets/logo.png"
            alt="Renty"
            style={{
              width: 104,
              height: 104,
              borderRadius: '50%',
              objectFit: 'cover',
              border: '3px solid #fff',
              boxShadow: '0 12px 28px rgba(79,70,229,0.20)',
              marginBottom: 20
            }}
          />
          <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 10 }}>Welcome to Renty</h1>
          <p style={{ color: 'var(--ink-secondary)', fontSize: 15, lineHeight: 1.6, marginBottom: 28 }}>
            Discover your next rental nearby. Seamless booking, verified owners, and instant chat across web & iOS.
          </p>
          <button className="btn-primary" style={{ width: '100%' }} onClick={() => setMode('login')}>
            Get Started
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div className="glass-card" style={{ maxWidth: 440, width: '100%', padding: 32 }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <img
            src="/assets/logo.png"
            alt="Renty"
            style={{
              width: 80,
              height: 80,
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
          <div style={{ background: 'rgba(239,68,68,0.12)', color: '#dc2626', padding: '10px 14px', borderRadius: 12, fontSize: 13, marginBottom: 14 }}>
            {error}
          </div>
        )}
        {successMsg && (
          <div style={{ background: 'rgba(34,197,94,0.14)', color: '#15803d', padding: '10px 14px', borderRadius: 12, fontSize: 13, marginBottom: 14 }}>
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
                placeholder="Email address"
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
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{ position: 'absolute', right: 12, top: 13, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-secondary)' }}
              >
                {showPass ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>

            <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: 6 }}>
              {loading ? 'Signing in...' : 'Login'}
            </button>

            <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--ink-secondary)', marginTop: 8 }}>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => { setError(''); setMode('signup') }}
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
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <select className="glass-input" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            <div style={{ position: 'relative' }}>
              <Lock size={17} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--accent-start)' }} />
              <input
                className="glass-input"
                style={{ paddingLeft: 42, paddingRight: 42 }}
                type={showPass ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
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
                onClick={() => { setError(''); setMode('login') }}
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

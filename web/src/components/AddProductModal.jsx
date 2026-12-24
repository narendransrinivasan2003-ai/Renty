import React, { useState } from 'react'
import { Check, CheckCircle2, ChevronLeft, Upload } from 'lucide-react'
import { addProduct } from '../api'

const FLOW_CATEGORIES = [
  { title: 'Car', label: 'Car', subtitle: 'Comfort & Power', img: '/assets/cat-car-real.png' },
  { title: 'phone', label: 'Phone', subtitle: 'Latest Models', img: '/assets/cat-phone-real.png' },
  { title: 'Bike', label: 'Bike', subtitle: 'Fast & Fun', img: '/assets/cat-bike-real.png' },
  { title: 'Camera', label: 'Camera', subtitle: 'Photography Gear', img: '/assets/cat-camera-real.png' },
  { title: 'Laptop', label: 'Laptop', subtitle: 'Work & Play', img: '/assets/cat-laptop-real.png' },
  { title: 'Fashion', label: 'Fashion', subtitle: 'Trendy Items', img: '/assets/cat-fashion-real.png' }
]

export function AddProductView({ userEmail, onPublished, onViewMyAds }) {
  const [step, setStep] = useState(1) // 1 = Category, 2 = Details, 3 = Photo, 4 = Done
  const [category, setCategory] = useState('')
  const [name, setName] = useState('')
  const [brandname, setBrandname] = useState('')
  const [location, setLocation] = useState('Chennai')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handlePublish = async () => {
    setError('')
    if (!imageFile) {
      setError('Please select a product photo.')
      return
    }
    setLoading(true)
    try {
      const res = await addProduct({
        name: name.trim(),
        location: location.trim(),
        price: price.trim(),
        description: description.trim(),
        brandname: brandname.trim(),
        type: category,
        useremail: userEmail,
        imageFile
      })
      if (res.success) {
        setStep(4)
        onPublished?.()
      } else {
        setError(res.message || 'Failed to publish product.')
      }
    } catch {
      setError('Network error while uploading product.')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setStep(1)
    setCategory('')
    setName('')
    setBrandname('')
    setLocation('Chennai')
    setPrice('')
    setDescription('')
    setImageFile(null)
    setPreviewUrl('')
    setError('')
  }

  if (step === 4) {
    return (
      <div className="glass-card" style={{ maxWidth: 520, margin: '32px auto', padding: 36, textAlign: 'center' }}>
        <CheckCircle2 size={64} color="#22c55e" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 8 }}>Success!</h2>
        <p style={{ color: 'var(--ink-secondary)', marginBottom: 24 }}>
          Your ad is now live for renters on both iOS and Web.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="btn-secondary" onClick={onViewMyAds}>View My Ads</button>
          <button className="btn-primary" onClick={resetForm}>Add Another</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {step > 1 && (
            <button
              className="glass-pill"
              onClick={() => setStep(step - 1)}
              style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 800 }}>
              {step === 1 ? 'Add Product' : step === 2 ? 'Include Details' : 'Upload Photos'}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
              {step === 1 ? 'What are you offering?' : step === 2 ? `Category: ${category}` : 'Add a clear product photo'}
            </p>
          </div>
        </div>
        <span className="glass-pill" style={{ padding: '6px 14px', fontSize: 12, fontWeight: 700, color: 'var(--accent-start)' }}>
          Step {step} of 3
        </span>
      </div>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.12)', color: '#dc2626', padding: '10px 14px', borderRadius: 12, fontSize: 13, marginBottom: 14 }}>
          {error}
        </div>
      )}

      {step === 1 && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 22 }}>
            {FLOW_CATEGORIES.map((cat) => {
              const selected = category === cat.title
              return (
                <button
                  key={cat.title}
                  type="button"
                  onClick={() => setCategory(cat.title)}
                  className="landing-cat-card"
                  style={{
                    height: 170,
                    border: selected ? '3px solid var(--accent-start)' : '1.5px solid rgba(255,255,255,0.92)',
                    boxShadow: selected
                      ? '0 0 0 4px rgba(79, 70, 229, 0.22), 0 18px 36px rgba(79, 70, 229, 0.24)'
                      : undefined
                  }}
                >
                  <img src={cat.img} alt={cat.label} className="landing-cat-img" />
                  {selected && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        zIndex: 2,
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: 'var(--accent-start)',
                        color: '#fff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 12px rgba(79,70,229,0.4)'
                      }}
                    >
                      <Check size={16} strokeWidth={3} />
                    </span>
                  )}
                  <span className="landing-cat-label">{cat.label}</span>
                  <span className="landing-cat-sub">{cat.subtitle}</span>
                </button>
              )
            })}
          </div>
          <button
            className="btn-primary"
            style={{ width: '100%' }}
            disabled={!category}
            onClick={() => setStep(2)}
          >
            Continue
          </button>
        </>
      )}

      {step === 2 && (
        <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Product Name *</label>
            <input className="glass-input" placeholder="e.g. Thar, MacBook Pro" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Brand Name *</label>
            <input className="glass-input" placeholder="e.g. Mahindra, Apple" value={brandname} onChange={(e) => setBrandname(e.target.value)} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>City *</label>
              <select className="glass-input" value={location} onChange={(e) => setLocation(e.target.value)}>
                <option value="Chennai">Chennai</option>
                <option value="Thiruvallur">Thiruvallur</option>
                <option value="Vellore">Vellore</option>
                <option value="Kanchipuram">Kanchipuram</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Price / Day (₹) *</label>
              <input className="glass-input" placeholder="1500" value={price} onChange={(e) => setPrice(e.target.value)} />
            </div>
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>Description *</label>
            <textarea
              className="glass-input"
              rows={4}
              placeholder="Condition, pickup rules, accessories included..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <button
            className="btn-primary"
            onClick={() => {
              if (!name.trim() || !brandname.trim() || !location.trim() || !price.trim() || !description.trim()) {
                setError('Please fill all required fields marked with *')
                return
              }
              setError('')
              setStep(3)
            }}
          >
            Next
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <label
            style={{
              border: '2px dashed rgba(79,70,229,0.35)',
              borderRadius: 20,
              height: 240,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              overflow: 'hidden',
              background: 'rgba(255,255,255,0.5)'
            }}
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <>
                <Upload size={36} color="var(--accent-start)" style={{ marginBottom: 10 }} />
                <span style={{ fontWeight: 600 }}>Click to choose product photo</span>
                <span style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 4 }}>JPG, PNG or WebP</span>
              </>
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleFileChange} />
          </label>

          <button className="btn-primary" disabled={loading || !imageFile} onClick={handlePublish}>
            {loading ? 'Publishing...' : 'Publish Ad'}
          </button>
        </div>
      )}
    </div>
  )
}

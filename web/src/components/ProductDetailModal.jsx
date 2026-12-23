import React, { useEffect, useState } from 'react'
import { CheckCircle2, MapPin, MessageCircle, Star, X } from 'lucide-react'
import { getProfileByEmail, productImageUrl } from '../api'

export function ProductDetailModal({ item, onClose, onChatWithOwner }) {
  const [ownerName, setOwnerName] = useState('')

  useEffect(() => {
    if (!item?.useremail) return
    getProfileByEmail(item.useremail)
      .then((res) => {
        if (res?.full_name) setOwnerName(res.full_name)
      })
      .catch(() => {})
  }, [item])

  if (!item) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="glass-card modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <span className="glass-pill" style={{ padding: '5px 12px', fontSize: 12, fontWeight: 700, color: 'var(--accent-start)' }}>
            {item.type}
          </span>
          <button
            onClick={onClose}
            className="glass-pill"
            style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        <img
          src={productImageUrl(item.image)}
          alt={item.name}
          style={{ width: '100%', height: 240, objectFit: 'cover', borderRadius: 18, marginBottom: 16, background: '#eef1f8' }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800 }}>{item.name}</h2>
          <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent-start)' }}>₹ {item.price}/day</span>
        </div>

        <p style={{ color: 'var(--ink-secondary)', fontSize: 14, lineHeight: 1.55, marginBottom: 12 }}>
          {item.description}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 13, color: 'var(--ink-secondary)', marginBottom: 18 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <MapPin size={15} color="var(--accent-start)" /> {item.location}
          </span>
          <span>Brand: <strong>{item.brandname}</strong></span>
        </div>

        <div className="glass-card" style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'var(--accent-soft)',
              color: 'var(--accent-start)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800
            }}
          >
            {(ownerName || item.useremail || 'O').slice(0, 2).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 14 }}>
              {ownerName || item.useremail}
              <CheckCircle2 size={14} color="var(--accent-start)" />
            </div>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{item.useremail} • Owner</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 18, fontSize: 13, color: 'var(--ink-secondary)' }}>
          <Star size={15} fill="#f59e0b" color="#f59e0b" />
          <strong>5.0</strong> (Verified Renty Listing)
        </div>

        <button className="btn-primary" style={{ width: '100%' }} onClick={() => onChatWithOwner(item, ownerName)}>
          <MessageCircle size={18} />
          Chat with Owner
        </button>
      </div>
    </div>
  )
}

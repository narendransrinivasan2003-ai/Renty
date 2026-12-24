import React, { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, MapPin, MessageCircle, Star, X } from 'lucide-react'
import { fetchReviews, getProfileByEmail, productImageUrl, submitReview } from '../api'

export function ProductDetailModal({ item, onClose, onChatWithOwner }) {
  const [ownerName, setOwnerName] = useState('')
  const [reviews, setReviews] = useState([])
  const [avgRating, setAvgRating] = useState(0)
  const [loadingReviews, setLoadingReviews] = useState(false)
  const [showAddReview, setShowAddReview] = useState(false)
  const [rating, setRating] = useState(5)
  const [feedback, setFeedback] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [reviewError, setReviewError] = useState('')

  const loadReviews = useCallback(async () => {
    if (!item?.useremail) return
    setLoadingReviews(true)
    try {
      const res = await fetchReviews(item.useremail)
      if (res?.status && Array.isArray(res.reviews)) {
        setReviews(res.reviews)
        setAvgRating(res.average_rating || 0)
      } else {
        setReviews([])
        setAvgRating(0)
      }
    } catch {
      setReviews([])
      setAvgRating(0)
    } finally {
      setLoadingReviews(false)
    }
  }, [item?.useremail])

  useEffect(() => {
    if (!item?.useremail) return
    getProfileByEmail(item.useremail)
      .then((res) => {
        if (res?.full_name) setOwnerName(res.full_name)
      })
      .catch(() => {})
    loadReviews()
  }, [item, loadReviews])

  if (!item) return null

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!feedback.trim()) return
    setSubmitting(true)
    setReviewError('')
    try {
      const savedUser = JSON.parse(localStorage.getItem('renty_user') || '{}')
      const res = await submitReview({
        user_id: savedUser.id,
        email: item.useremail,
        reviewer_email: savedUser.email,
        rating,
        feedback: feedback.trim()
      })
      if (res?.status) {
        setFeedback('')
        setRating(5)
        setShowAddReview(false)
        loadReviews()
      } else {
        setReviewError(res?.message || 'Failed to submit review')
      }
    } catch {
      setReviewError('Could not reach backend server.')
    } finally {
      setSubmitting(false)
    }
  }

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

        {/* Backend Reviews Section */}
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 700 }}>
              <Star size={16} fill="#f59e0b" color="#f59e0b" />
              <span>
                {reviews.length > 0 ? `${avgRating.toFixed(1)} · Review (${reviews.length})` : 'Reviews (0)'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAddReview((v) => !v)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 14px',
                borderRadius: 999,
                border: 'none',
                background: showAddReview
                  ? 'rgba(210, 218, 238, 0.5)'
                  : 'linear-gradient(135deg, var(--accent-start), var(--accent-end))',
                color: showAddReview ? 'var(--ink-primary)' : '#fff',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: showAddReview ? 'none' : '0 6px 16px rgba(79, 70, 229, 0.25)'
              }}
            >
              <Star size={13} fill={showAddReview ? 'none' : '#fde047'} color={showAddReview ? 'currentColor' : '#fde047'} />
              {showAddReview ? 'Cancel' : 'Write Review'}
            </button>
          </div>

          {showAddReview && (
            <form onSubmit={handleReviewSubmit} className="glass-card" style={{ padding: 12, marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setRating(n)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                    <Star size={22} fill={rating >= n ? '#f59e0b' : 'none'} color="#f59e0b" />
                  </button>
                ))}
              </div>
              <textarea
                className="glass-input"
                rows={2}
                placeholder="Write your review..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                style={{ height: 'auto', padding: '10px 12px' }}
              />
              {reviewError && <div style={{ color: '#dc2626', fontSize: 12 }}>{reviewError}</div>}
              <button className="btn-primary" type="submit" disabled={submitting || !feedback.trim()} style={{ padding: '9px 16px', fontSize: 13 }}>
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}

          {loadingReviews ? (
            <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>Loading reviews...</div>
          ) : reviews.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>No reviews yet from backend.</div>
          ) : (
            <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
              {reviews.map((r) => {
                const reviewerAvatar =
                  (r.gender || '').trim().toLowerCase() === 'female'
                    ? '/assets/avatar_female.png'
                    : '/assets/avatar_male.png'
                return (
                  <div key={r.id} className="glass-card" style={{ minWidth: 250, padding: 14, flexShrink: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                        <img
                          src={reviewerAvatar}
                          alt={r.author}
                          style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover', border: '1.5px solid #fff', flexShrink: 0 }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: 13.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {r.author}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--ink-secondary)' }}>Verified Renter</div>
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: 11.5,
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: 999,
                          background: 'rgba(245, 158, 11, 0.14)',
                          color: '#b45309',
                          flexShrink: 0
                        }}
                      >
                        <Star size={12} fill="#f59e0b" color="#f59e0b" />
                        <span>{Number(r.rating).toFixed(1)}</span>
                      </div>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.45 }}>{r.feedback}</p>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <button className="btn-primary" style={{ width: '100%' }} onClick={() => onChatWithOwner(item, ownerName)}>
          <MessageCircle size={18} />
          Chat with Owner
        </button>
      </div>
    </div>
  )
}

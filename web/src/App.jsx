import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Bell,
  FileText,
  Home,
  LogOut,
  MapPin,
  MessageCircle,
  PlusCircle,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Star,
  Trash2,
  User as UserIcon,
  X
} from 'lucide-react'
import {
  deleteAccount,
  deleteProduct,
  fetchMyAds,
  fetchProducts,
  productImageUrl
} from './api'
import { AuthViews } from './components/AuthViews'
import { AddProductView } from './components/AddProductModal'
import { ProductDetailModal } from './components/ProductDetailModal'
import { ChatsView } from './components/ChatViews'

const CATEGORIES = ['All', 'Car', 'Bike', 'Laptop', 'Camera', 'phone', 'Fashion']
const CITIES = ['All City', 'Chennai', 'Thiruvallur', 'Vellore', 'Kanchipuram']

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('renty_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [tab, setTab] = useState('home') // 'home' | 'chats' | 'add' | 'myads' | 'profile'
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [myAds, setMyAds] = useState([])
  const [loadingMyAds, setLoadingMyAds] = useState(false)

  const [searchText, setSearchText] = useState('')
  const [selectedCity, setSelectedCity] = useState('All City')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedProduct, setSelectedProduct] = useState(null)

  const [showNotifications, setShowNotifications] = useState(false)
  const [showAI, setShowAI] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedbackText, setFeedbackText] = useState('')
  const [feedbackRating, setFeedbackRating] = useState(5)

  const [aiMessages, setAiMessages] = useState([
    { fromMe: false, text: 'Hello! I am Renty AI. Ask me about rentals, pricing, or listing your items.' }
  ])
  const [aiDraft, setAiDraft] = useState('')

  const [chats, setChats] = useState([])
  const [activeChatEmail, setActiveChatEmail] = useState(null)

  const loadAllProducts = useCallback(async () => {
    setLoadingProducts(true)
    try {
      const res = await fetchProducts()
      if (res.success && Array.isArray(res.data)) {
        setProducts(res.data)
      }
    } catch {
      // ignore
    } finally {
      setLoadingProducts(false)
    }
  }, [])

  const loadUserAds = useCallback(async () => {
    if (!user?.email) return
    setLoadingMyAds(true)
    try {
      const res = await fetchMyAds(user.email)
      if (res.status && Array.isArray(res.data)) {
        setMyAds(res.data)
      } else {
        setMyAds([])
      }
    } catch {
      setMyAds([])
    } finally {
      setLoadingMyAds(false)
    }
  }, [user?.email])

  useEffect(() => {
    if (user) {
      loadAllProducts()
      loadUserAds()
    }
  }, [user, loadAllProducts, loadUserAds])

  const handleLoginSuccess = (loggedInUser) => {
    localStorage.setItem('renty_user', JSON.stringify(loggedInUser))
    setUser(loggedInUser)
    setTab('home')
  }

  const handleLogout = () => {
    localStorage.removeItem('renty_user')
    setUser(null)
    setMyAds([])
    setChats([])
  }

  const handleDeleteAd = async (id) => {
    if (!window.confirm('Delete this product? This action cannot be undone.')) return
    const res = await deleteProduct(id)
    if (res.success) {
      loadUserAds()
      loadAllProducts()
    }
  }

  const handleDeleteAccount = async () => {
    if (!user?.email) return
    if (!window.confirm('Delete your account permanently? This cannot be undone.')) return
    const res = await deleteAccount(user.email)
    if (res.status) {
      handleLogout()
    } else {
      alert(res.message || 'Failed to delete account')
    }
  }

  const handleChatWithOwner = (item, resolvedName) => {
    const ownerEmail = item.useremail
    const displayName = resolvedName || ownerEmail.split('@')[0]
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setChats((prev) => {
      const exists = prev.find((c) => c.email === ownerEmail)
      if (exists) {
        return prev.map((c) => (c.email === ownerEmail ? { ...c, product: item } : c))
      }
      return [
        {
          email: ownerEmail,
          name: displayName,
          unread: 0,
          product: item,
          messages: [
            { fromMe: true, text: `Hi! Is "${item.name}" available for rent?`, time: now }
          ]
        },
        ...prev
      ]
    })
    setActiveChatEmail(ownerEmail)
    setSelectedProduct(null)
    setTab('chats')
  }

  const handleSendChatMessage = (email, text) => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    setChats((prev) =>
      prev.map((c) =>
        c.email === email
          ? { ...c, messages: [...c.messages, { fromMe: true, text, time: now }] }
          : c
      )
    )
  }

  const handleSendAI = (e) => {
    e.preventDefault()
    if (!aiDraft.trim()) return
    const q = aiDraft.trim()
    setAiDraft('')
    let reply = 'You can browse items by city and category on Home, or tap any item to chat with the owner!'
    if (q.toLowerCase().includes('list') || q.toLowerCase().includes('add')) {
      reply = 'Go to the Add tab, pick a category, fill in your product details and price per day, and upload a photo to publish live.'
    } else if (q.toLowerCase().includes('price')) {
      reply = 'Each listing shows its daily rental rate (₹/day). You can message the owner directly for multi-day bookings.'
    }
    setAiMessages((prev) => [...prev, { fromMe: true, text: q }, { fromMe: false, text: reply }])
  }

  const filteredProducts = useMemo(() => {
    return products.filter((item) => {
      const catOk = selectedCategory === 'All' || item.type === selectedCategory
      const cityOk = selectedCity === 'All City' || item.location === selectedCity
      const searchOk = !searchText.trim() || item.name.toLowerCase().includes(searchText.trim().toLowerCase())
      return catOk && cityOk && searchOk
    })
  }, [products, selectedCategory, selectedCity, searchText])

  const avatarSrc =
    (user?.gender || '').trim().toLowerCase() === 'female'
      ? '/assets/avatar_female.png'
      : '/assets/avatar_male.png'

  if (!user) {
    return (
      <>
        <div className="aurora-bg">
          <div className="aurora-orb orb-1" />
          <div className="aurora-orb orb-2" />
          <div className="aurora-orb orb-3" />
        </div>
        <AuthViews onLoginSuccess={handleLoginSuccess} />
      </>
    )
  }

  return (
    <>
      <div className="aurora-bg">
        <div className="aurora-orb orb-1" />
        <div className="aurora-orb orb-2" />
        <div className="aurora-orb orb-3" />
      </div>

      <div className="app-shell">
        {/* Top Liquid Glass Navigation */}
        <header className="glass-card top-nav">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => setTab('home')}>
            <img
              src="/assets/logo.png"
              alt="Renty"
              style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', border: '2px solid #fff' }}
            />
            <div>
              <div style={{ fontWeight: 800, fontSize: 19, lineHeight: 1.1 }}>Renty</div>
              <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>Discover rentals nearby</div>
            </div>
          </div>

          <nav className="nav-links">
            <button className={`nav-tab ${tab === 'home' ? 'active' : ''}`} onClick={() => setTab('home')}>
              <Home size={16} /> Home
            </button>
            <button className={`nav-tab ${tab === 'chats' ? 'active' : ''}`} onClick={() => setTab('chats')}>
              <MessageCircle size={16} /> Chats
            </button>
            <button className={`nav-tab ${tab === 'add' ? 'active' : ''}`} onClick={() => setTab('add')}>
              <PlusCircle size={16} /> Add
            </button>
            <button className={`nav-tab ${tab === 'myads' ? 'active' : ''}`} onClick={() => setTab('myads')}>
              <FileText size={16} /> My Ads
            </button>
            <button className={`nav-tab ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>
              <UserIcon size={16} /> Profile
            </button>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              className="glass-pill"
              onClick={() => setShowNotifications(true)}
              style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--accent-start)' }}
              title="Notifications"
            >
              <Bell size={18} />
            </button>
            <img
              src={avatarSrc}
              alt="Avatar"
              onClick={() => setTab('profile')}
              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '2px solid #fff', cursor: 'pointer' }}
            />
          </div>
        </header>

        {/* HOME TAB */}
        {tab === 'home' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <div className="glass-card" style={{ flex: '1 1 280px', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px' }}>
                <Search size={18} color="var(--ink-secondary)" />
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search cars, bikes, cameras..."
                  style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: 15, color: 'var(--ink-primary)' }}
                />
              </div>

              <div className="glass-pill" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px' }}>
                <MapPin size={16} color="var(--accent-start)" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  style={{ border: 'none', background: 'transparent', outline: 'none', fontWeight: 600, fontSize: 14, color: 'var(--ink-primary)', cursor: 'pointer' }}
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Categories */}
            <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className="glass-pill"
                    style={{
                      padding: '9px 18px',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: 14,
                      whiteSpace: 'nowrap',
                      background: active ? 'var(--accent-start)' : 'rgba(255,255,255,0.82)',
                      color: active ? '#fff' : 'var(--ink-primary)'
                    }}
                  >
                    {cat}
                  </button>
                )
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 21, fontWeight: 800 }}>Recommended Items</h2>
              <button className="btn-secondary" onClick={loadAllProducts} style={{ padding: '7px 14px', fontSize: 13 }}>
                <RefreshCw size={14} /> {filteredProducts.length} available
              </button>
            </div>

            {loadingProducts && products.length === 0 ? (
              <div className="glass-card" style={{ padding: 48, textAlign: 'center', color: 'var(--ink-secondary)' }}>
                Loading rental items...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="glass-card" style={{ padding: 48, textAlign: 'center', color: 'var(--ink-secondary)' }}>
                No matching items found.
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((item) => (
                  <div
                    key={item.id}
                    className="glass-card"
                    onClick={() => setSelectedProduct(item)}
                    style={{ padding: 14, cursor: 'pointer', transition: 'transform 0.15s' }}
                  >
                    <div style={{ position: 'relative', marginBottom: 12 }}>
                      <img
                        src={productImageUrl(item.image)}
                        alt={item.name}
                        style={{ width: '100%', height: 190, objectFit: 'cover', borderRadius: 16, background: '#eef1f8' }}
                      />
                      <span
                        className="glass-pill"
                        style={{ position: 'absolute', top: 10, right: 10, padding: '4px 10px', fontSize: 11, fontWeight: 700 }}
                      >
                        {item.type}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <h3 style={{ fontSize: 17, fontWeight: 700 }}>{item.name}</h3>
                      <span style={{ background: 'var(--accent-soft)', color: 'var(--accent-start)', fontWeight: 700, fontSize: 13, padding: '4px 10px', borderRadius: 999 }}>
                        ₹ {item.price}/day
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--ink-secondary)' }}>
                      <MapPin size={13} color="var(--accent-start)" /> {item.location}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CHATS TAB */}
        {tab === 'chats' && (
          <ChatsView
            user={user}
            chats={chats}
            activeChatEmail={activeChatEmail}
            onSelectChat={setActiveChatEmail}
            onSendMessage={handleSendChatMessage}
            onRefresh={loadAllProducts}
            onViewProduct={(item) => setSelectedProduct(item)}
          />
        )}

        {/* ADD PRODUCT TAB */}
        {tab === 'add' && (
          <AddProductView
            userEmail={user.email}
            onPublished={() => {
              loadAllProducts()
              loadUserAds()
            }}
            onViewMyAds={() => setTab('myads')}
          />
        )}

        {/* MY ADS TAB */}
        {tab === 'myads' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: 26, fontWeight: 800 }}>My Ads</h2>
                <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                  Listed under {user.email}
                </p>
              </div>
              <button className="btn-secondary" onClick={loadUserAds}>
                <RefreshCw size={15} /> Refresh
              </button>
            </div>

            {loadingMyAds && myAds.length === 0 ? (
              <div className="glass-card" style={{ padding: 48, textAlign: 'center', color: 'var(--ink-secondary)' }}>
                Loading your ads...
              </div>
            ) : myAds.length === 0 ? (
              <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
                <p style={{ fontWeight: 600, marginBottom: 14 }}>No ads found for {user.email}.</p>
                <button className="btn-primary" onClick={() => setTab('add')}>
                  <PlusCircle size={16} /> Post Your First Ad
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {myAds.map((ad) => (
                  <div key={ad.id} className="glass-card" style={{ padding: 14, display: 'flex', gap: 14, alignItems: 'center' }}>
                    <img
                      src={productImageUrl(ad.image)}
                      alt={ad.name}
                      style={{ width: 96, height: 96, borderRadius: 16, objectFit: 'cover', flexShrink: 0, background: '#eef1f8' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {ad.name}
                        </h3>
                        <button
                          onClick={() => handleDeleteAd(ad.id)}
                          style={{ background: 'rgba(239,68,68,0.12)', color: '#dc2626', border: 'none', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}
                          title="Delete ad"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--ink-secondary)', margin: '4px 0 8px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {ad.description}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ background: 'var(--accent-soft)', color: 'var(--accent-start)', fontWeight: 700, fontSize: 12, padding: '3px 9px', borderRadius: 999 }}>
                          ₹ {ad.price}/day
                        </span>
                        <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{ad.location}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PROFILE TAB */}
        {tab === 'profile' && (
          <div style={{ maxWidth: 520, margin: '12px auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="glass-card" style={{ padding: 32, textAlign: 'center' }}>
              <img
                src={avatarSrc}
                alt="User Avatar"
                style={{ width: 108, height: 108, borderRadius: '50%', objectFit: 'cover', border: '3px solid #fff', boxShadow: '0 12px 28px rgba(79,70,229,0.2)', marginBottom: 14 }}
              />
              <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>{user.full_name}</h2>
              <span className="glass-pill" style={{ padding: '6px 14px', fontSize: 13, color: 'var(--ink-secondary)', display: 'inline-block' }}>
                {user.email}
              </span>
            </div>

            <button className="glass-card" onClick={() => setShowFeedback(true)} style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer', border: '1px solid rgba(255,255,255,0.85)', textAlign: 'left' }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(245,158,11,0.14)', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Star size={20} />
              </div>
              <span style={{ fontWeight: 700, fontSize: 16, flex: 1 }}>Feedback</span>
            </button>

            <button className="glass-card" onClick={handleDeleteAccount} style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer', border: '1px solid rgba(255,255,255,0.85)', textAlign: 'left' }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(239,68,68,0.14)', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Trash2 size={20} />
              </div>
              <span style={{ fontWeight: 700, fontSize: 16, flex: 1 }}>Delete Account</span>
            </button>

            <button className="glass-card" onClick={handleLogout} style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer', border: '1px solid rgba(255,255,255,0.85)', textAlign: 'left' }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--accent-soft)', color: 'var(--accent-start)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <LogOut size={20} />
              </div>
              <span style={{ fontWeight: 700, fontSize: 16, flex: 1 }}>Log Out</span>
            </button>
          </div>
        )}
      </div>

      {/* Mobile Bottom Glass Tab Bar */}
      <div className="glass-pill mobile-bottom-bar">
        {[
          { id: 'home', label: 'Home', Icon: Home },
          { id: 'chats', label: 'Chats', Icon: MessageCircle },
          { id: 'add', label: 'Add', Icon: PlusCircle },
          { id: 'myads', label: 'My Ads', Icon: FileText },
          { id: 'profile', label: 'Profile', Icon: UserIcon }
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            style={{
              background: tab === id ? 'var(--accent-soft)' : 'transparent',
              color: tab === id ? 'var(--accent-start)' : 'var(--ink-secondary)',
              border: 'none',
              borderRadius: 999,
              padding: '6px 12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              fontSize: 10,
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>

      {/* AI Floating Action Button */}
      <button
        className="fab-ai"
        onClick={() => setShowAI((prev) => !prev)}
        aria-expanded={showAI}
        aria-label={showAI ? 'Close Renty AI chat' : 'Open Renty AI chat'}
        title="Renty AI Assistant"
      >
        {showAI ? <X size={24} /> : <Sparkles size={24} />}
      </button>

      {/* Product Detail Modal */}
      <ProductDetailModal
        item={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onChatWithOwner={handleChatWithOwner}
      />

      {/* Notifications Modal */}
      {showNotifications && (
        <div className="modal-backdrop" onClick={() => setShowNotifications(false)}>
          <div className="glass-card modal-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 20, fontWeight: 800 }}>Notifications</h3>
              <button className="glass-pill" onClick={() => setShowNotifications(false)} style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
            {[
              { title: 'Product Booking Successful', msg: 'Your rental item is ready for pickup.', time: '10:00 am' },
              { title: 'Pickup Time Confirmed', msg: 'See you at the scheduled pickup time!', time: '09:00 am' }
            ].map((n, i) => (
              <div key={i} className="glass-card" style={{ padding: 14, marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
                  <span>{n.title}</span>
                  <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{n.time}</span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>{n.msg}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedback && (
        <div className="modal-backdrop" onClick={() => setShowFeedback(false)}>
          <div className="glass-card modal-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 20, fontWeight: 800 }}>Rate Renty</h3>
              <button className="glass-pill" onClick={() => setShowFeedback(false)} style={{ width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => setFeedbackRating(n)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <Star size={28} fill={feedbackRating >= n ? '#f59e0b' : 'none'} color="#f59e0b" />
                </button>
              ))}
            </div>
            <textarea
              className="glass-input"
              rows={4}
              placeholder="Share your feedback..."
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              style={{ marginBottom: 14 }}
            />
            <button
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                setFeedbackText('')
                setShowFeedback(false)
              }}
            >
              Submit Feedback
            </button>
          </div>
        </div>
      )}

      {/* Renty AI Side Chat Widget */}
      {showAI && (
        <aside className="ai-chat-widget" aria-label="Renty AI chat">
          <div
            style={{
              padding: '14px 16px',
              background: 'linear-gradient(135deg, var(--accent-start), var(--accent-end))',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.2)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Sparkles size={18} />
              </span>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.2 }}>Renty AI</h3>
                <span style={{ fontSize: 11.5, opacity: 0.88 }}>Online · Rental Assistant</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAI(false)}
              aria-label="Close Renty AI chat"
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                border: 'none',
                background: 'rgba(255,255,255,0.18)',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10
            }}
          >
            {aiMessages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.fromMe ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                  padding: '10px 14px',
                  borderRadius: m.fromMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  fontSize: 13.5,
                  lineHeight: 1.45,
                  background: m.fromMe
                    ? 'linear-gradient(135deg, var(--accent-start), var(--accent-end))'
                    : 'rgba(242, 245, 252, 0.95)',
                  border: m.fromMe ? 'none' : '1px solid rgba(210, 218, 238, 0.8)',
                  color: m.fromMe ? '#fff' : 'var(--ink-primary)'
                }}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSendAI}
            style={{
              padding: '10px 12px 12px',
              borderTop: '1px solid rgba(210, 218, 238, 0.7)',
              display: 'flex',
              gap: 8,
              background: 'rgba(255,255,255,0.72)'
            }}
          >
            <input
              className="glass-input"
              style={{ height: 42, fontSize: 14 }}
              placeholder="Ask about rentals..."
              value={aiDraft}
              onChange={(e) => setAiDraft(e.target.value)}
            />
            <button
              className="btn-primary"
              type="submit"
              disabled={!aiDraft.trim()}
              style={{ padding: '0 16px', height: 42 }}
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </form>
        </aside>
      )}
    </>
  )
}

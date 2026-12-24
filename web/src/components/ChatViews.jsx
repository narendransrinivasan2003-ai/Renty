import React, { useState } from 'react'
import {
  Calendar,
  Camera,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Home,
  MapPin,
  MessageCircle,
  MoreVertical,
  Navigation,
  Paperclip,
  Phone,
  RefreshCw,
  Search,
  Send,
  Smile,
  Video
} from 'lucide-react'
import { productImageUrl } from '../api'

export function ChatsView({
  user,
  chats,
  activeChatEmail,
  onSelectChat,
  onSendMessage,
  onRefresh,
  onViewProduct
}) {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')

  const visibleChats = chats.filter((c) => {
    if (filter === 'unread' && !c.unread) return false
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const activeChat = chats.find((c) => c.email === activeChatEmail) || null
  const todayLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })

  const handleSend = (e) => {
    e.preventDefault()
    if (!draft.trim() || !activeChat) return
    onSendMessage(activeChat.email, draft.trim())
    setDraft('')
  }

  const sendQuickAction = (text) => {
    if (!activeChat) return
    onSendMessage(activeChat.email, text)
  }

  return (
    <div className={`chat-layout ${activeChat ? 'has-active' : ''}`}>
      {/* Left: Conversations List */}
      <div className="glass-card chat-sidebar" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>Hello,</div>
            <h2 style={{ fontSize: 22, fontWeight: 800 }}>{user?.full_name || 'Chats'}</h2>
          </div>
          <button
            className="glass-pill"
            onClick={onRefresh}
            style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            title="Refresh chats"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        <div className="glass-pill" style={{ display: 'flex', padding: 4, gap: 4 }}>
          <button
            onClick={() => setFilter('all')}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 999,
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 13,
              background: filter === 'all' ? 'var(--accent-start)' : 'transparent',
              color: filter === 'all' ? '#fff' : 'var(--ink-secondary)'
            }}
          >
            All Chats
          </button>
          <button
            onClick={() => setFilter('unread')}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 999,
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 13,
              background: filter === 'unread' ? 'var(--accent-start)' : 'transparent',
              color: filter === 'unread' ? '#fff' : 'var(--ink-secondary)'
            }}
          >
            Unread
          </button>
        </div>

        <div className="input-icon-wrap">
          <span className="input-icon-left"><Search size={15} /></span>
          <input
            className="glass-input"
            style={{ paddingLeft: 36, height: 40, fontSize: 13 }}
            placeholder="Search chats..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto' }}>
          {visibleChats.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 28, color: 'var(--ink-secondary)', fontSize: 13 }}>
              <MessageCircle size={28} style={{ margin: '0 auto 8px', opacity: 0.6 }} />
              No conversations yet. Click &ldquo;Chat with Owner&rdquo; on any item!
            </div>
          ) : (
            visibleChats.map((c) => {
              const isSelected = activeChat?.email === c.email
              const initials = c.name.slice(0, 2).toUpperCase()
              return (
                <button
                  key={c.email}
                  onClick={() => onSelectChat(c.email)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: 12,
                    borderRadius: 18,
                    border: isSelected ? '1.5px solid var(--accent-start)' : '1px solid rgba(255,255,255,0.8)',
                    background: isSelected ? 'rgba(79,70,229,0.08)' : 'rgba(255,255,255,0.65)',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--accent-start), var(--accent-end))',
                        color: '#fff',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {initials}
                    </div>
                    <span
                      style={{
                        position: 'absolute',
                        right: 0,
                        bottom: 0,
                        width: 11,
                        height: 11,
                        borderRadius: '50%',
                        background: '#22c55e',
                        border: '2px solid #fff'
                      }}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink-primary)' }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.messages[c.messages.length - 1]?.text || 'Tap to chat'}
                    </div>
                  </div>
                  {c.unread > 0 && (
                    <span style={{ background: 'var(--accent-start)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999 }}>
                      {c.unread}
                    </span>
                  )}
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* Right: Modern Purple-Indigo Chat Thread */}
      <div className="glass-card chat-thread-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
        {activeChat ? (
          <>
            {/* Purple Gradient Header */}
            <div
              style={{
                padding: '14px 18px',
                background: 'linear-gradient(135deg, #4f46e5, #6d28d9)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  className="chat-back-btn"
                  aria-label="Back to conversations"
                  onClick={() => onSelectChat(null)}
                >
                  <ChevronLeft size={20} />
                </button>

                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.22)',
                      border: '1.5px solid rgba(255,255,255,0.8)',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: 15,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {activeChat.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span
                    style={{
                      position: 'absolute',
                      right: 0,
                      bottom: 0,
                      width: 11,
                      height: 11,
                      borderRadius: '50%',
                      background: '#22c55e',
                      border: '2px solid #4f46e5'
                    }}
                  />
                </div>

                <div>
                  <div style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.2 }}>{activeChat.name}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.88)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} />
                    Online now
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  title="Voice Call"
                  onClick={() => sendQuickAction('Can we hop on a quick voice call?')}
                  style={{ width: 34, height: 34, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.14)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <Phone size={16} />
                </button>
                <button
                  type="button"
                  title="Video Call"
                  onClick={() => sendQuickAction('Would you like a quick video tour of the item?')}
                  style={{ width: 34, height: 34, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.14)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <Video size={16} />
                </button>
                <button
                  type="button"
                  title="Options"
                  style={{ width: 34, height: 34, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.14)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <MoreVertical size={16} />
                </button>
              </div>
            </div>

            {/* Pinned Listing Banner */}
            {activeChat.product && (
              <div
                style={{
                  margin: '12px 16px 0',
                  padding: '10px 14px',
                  borderRadius: 16,
                  background: 'rgba(255, 255, 255, 0.92)',
                  border: '1px solid rgba(210, 218, 238, 0.85)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  boxShadow: '0 6px 18px rgba(24, 34, 78, 0.05)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <img
                    src={productImageUrl(activeChat.product.image)}
                    alt={activeChat.product.name}
                    style={{ width: 54, height: 42, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {activeChat.product.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <MapPin size={12} />
                      {activeChat.product.location} · ₹{activeChat.product.price}/day
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onViewProduct?.(activeChat.product)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '7px 12px',
                    borderRadius: 999,
                    border: 'none',
                    background: 'var(--accent-soft)',
                    color: 'var(--accent-start)',
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  View Item
                  <ChevronRight size={14} />
                </button>
              </div>
            )}

            {/* Messages Area */}
            <div style={{ flex: 1, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 12, overflowY: 'auto', minHeight: 320 }}>
              <div style={{ alignSelf: 'center', marginBottom: 4 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 12px',
                    borderRadius: 999,
                    background: 'rgba(79, 70, 229, 0.1)',
                    color: '#4f46e5',
                    fontSize: 12,
                    fontWeight: 600
                  }}
                >
                  <Calendar size={13} />
                  Today, {todayLabel}
                </span>
              </div>

              {activeChat.messages.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: m.fromMe ? 'flex-end' : 'flex-start',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: m.fromMe ? 'flex-end' : 'flex-start',
                    maxWidth: '76%'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                    {!m.fromMe && (
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, var(--accent-start), var(--accent-end))',
                          color: '#fff',
                          fontSize: 11,
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        {activeChat.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div
                      style={{
                        padding: '11px 15px',
                        borderRadius: m.fromMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        background: m.fromMe
                          ? 'linear-gradient(135deg, #5b21b6, #7c3aed)'
                          : '#ffffff',
                        color: m.fromMe ? '#fff' : 'var(--ink-primary)',
                        boxShadow: '0 4px 14px rgba(24, 34, 78, 0.08)',
                        fontSize: 14,
                        lineHeight: 1.45
                      }}
                    >
                      {m.text}
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 11,
                      color: 'var(--ink-secondary)',
                      marginTop: 4,
                      paddingLeft: m.fromMe ? 0 : 36
                    }}
                  >
                    <span>{m.time}</span>
                    {m.fromMe && <CheckCheck size={13} color="#4f46e5" />}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Action Chips */}
            <div style={{ padding: '0 16px 10px', display: 'flex', gap: 8, overflowX: 'auto' }}>
              <button
                type="button"
                className="chat-quick-chip"
                onClick={() =>
                  sendQuickAction(
                    activeChat.product
                      ? `Sharing listing: ${activeChat.product.name} (₹${activeChat.product.price}/day)`
                      : 'Here are the rental item details.'
                  )
                }
              >
                <Home size={13} />
                Send Listing
              </button>
              <button
                type="button"
                className="chat-quick-chip"
                onClick={() => sendQuickAction('Can we schedule a pickup / visit this weekend?')}
              >
                <Calendar size={13} />
                Schedule Visit
              </button>
              <button
                type="button"
                className="chat-quick-chip"
                onClick={() =>
                  sendQuickAction(
                    activeChat.product?.location
                      ? `Pickup location: ${activeChat.product.location}`
                      : 'Please share your pickup location.'
                  )
                }
              >
                <Navigation size={13} />
                Share Location
              </button>
            </div>

            {/* Pill Composer */}
            <form
              onSubmit={handleSend}
              style={{
                margin: '0 14px 14px',
                padding: '6px 8px 6px 14px',
                borderRadius: 999,
                background: 'rgba(255, 255, 255, 0.94)',
                border: '1px solid rgba(210, 218, 238, 0.95)',
                boxShadow: '0 6px 20px rgba(24, 34, 78, 0.06)',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <button
                type="button"
                onClick={() => setDraft((d) => `${d} 👍`.trim())}
                aria-label="Add emoji"
                style={{ background: 'none', border: 'none', color: 'var(--ink-secondary)', cursor: 'pointer', display: 'flex' }}
              >
                <Smile size={19} />
              </button>
              <input
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  fontSize: 14,
                  color: 'var(--ink-primary)'
                }}
                placeholder="Type a message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button
                type="button"
                aria-label="Attach file"
                onClick={() => sendQuickAction('📄 Rental Agreement & Item Details attached.')}
                style={{ background: 'none', border: 'none', color: 'var(--ink-secondary)', cursor: 'pointer', display: 'flex' }}
              >
                <Paperclip size={18} />
              </button>
              <button
                type="button"
                aria-label="Send photo"
                onClick={() => sendQuickAction('📷 Shared item photo.')}
                style={{ background: 'none', border: 'none', color: 'var(--ink-secondary)', cursor: 'pointer', display: 'flex' }}
              >
                <Camera size={18} />
              </button>
              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label="Send message"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  border: 'none',
                  background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: draft.trim() ? 'pointer' : 'not-allowed',
                  opacity: draft.trim() ? 1 : 0.5,
                  flexShrink: 0
                }}
              >
                <Send size={16} />
              </button>
            </form>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 32, color: 'var(--ink-secondary)' }}>
            <MessageCircle size={44} style={{ opacity: 0.45, marginBottom: 12 }} />
            <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--ink-primary)' }}>Select a conversation</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Choose a chat from the left or start one from any product listing.</div>
          </div>
        )}
      </div>
    </div>
  )
}

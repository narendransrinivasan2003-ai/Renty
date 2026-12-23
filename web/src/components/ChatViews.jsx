import React, { useState } from 'react'
import { MessageCircle, RefreshCw, Search, Send } from 'lucide-react'

export function ChatsView({ user, chats, activeChatEmail, onSelectChat, onSendMessage, onRefresh }) {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')

  const visibleChats = chats.filter((c) => {
    if (filter === 'unread' && !c.unread) return false
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const activeChat = chats.find((c) => c.email === activeChatEmail) || visibleChats[0] || null

  const handleSend = (e) => {
    e.preventDefault()
    if (!draft.trim() || !activeChat) return
    onSendMessage(activeChat.email, draft.trim())
    setDraft('')
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 340px) 1fr', gap: 18, minHeight: 540 }}>
      {/* Left: Conversations List */}
      <div className="glass-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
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

        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--ink-secondary)' }} />
          <input
            className="glass-input"
            style={{ paddingLeft: 36, paddingTop: 10, paddingBottom: 10, fontSize: 13 }}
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
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {initials}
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

      {/* Right: Thread */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {activeChat ? (
          <>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(210,218,238,0.6)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--accent-start), var(--accent-end))',
                  color: '#fff',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {activeChat.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{activeChat.name}</div>
                <div style={{ fontSize: 12, color: '#16a34a' }}>online</div>
              </div>
            </div>

            <div style={{ flex: 1, padding: 20, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto', minHeight: 340 }}>
              {activeChat.messages.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: m.fromMe ? 'flex-end' : 'flex-start',
                    maxWidth: '72%',
                    padding: '10px 14px',
                    borderRadius: 16,
                    background: m.fromMe ? 'linear-gradient(135deg, var(--accent-start), var(--accent-end))' : 'rgba(255,255,255,0.9)',
                    color: m.fromMe ? '#fff' : 'var(--ink-primary)',
                    boxShadow: '0 4px 12px rgba(24,34,78,0.06)',
                    fontSize: 14
                  }}
                >
                  <div>{m.text}</div>
                  <div style={{ fontSize: 10, opacity: 0.75, marginTop: 4, textAlign: 'right' }}>{m.time}</div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} style={{ padding: 14, borderTop: '1px solid rgba(210,218,238,0.6)', display: 'flex', gap: 10 }}>
              <input
                className="glass-input"
                placeholder="Type a message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button className="btn-primary" type="submit" disabled={!draft.trim()}>
                <Send size={16} />
              </button>
            </form>
          </>
        ) : (
          <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--ink-secondary)', padding: 32 }}>
            Select a conversation to start chatting
          </div>
        )}
      </div>
    </div>
  )
}

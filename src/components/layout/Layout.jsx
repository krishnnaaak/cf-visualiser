import { useApp } from '../../AppContext.jsx'
import { getRankColor } from '../../lib/analytics.js'

const NAV = [
  { id: 'overview',        label: 'Overview',       icon: '⬡' },
  { id: 'submissions',     label: 'Submissions',     icon: '◈' },
  { id: 'rating',          label: 'Rating',          icon: '◎' },
  { id: 'skills',          label: 'Skills',          icon: '◇' },
  { id: 'contests',        label: 'Contests',        icon: '◉' },
  { id: 'activity',        label: 'Activity',        icon: '▦' },
  { id: 'recommendations', label: 'Practice Queue',  icon: '▷' },
  { id: 'goals',           label: 'Goals',           icon: '◎' },
  { id: 'compare',         label: 'Compare',         icon: '⇌' },
  { id: 'coach',           label: 'Coach',           icon: '◈' },
  { id: 'achievements',    label: 'Achievements',    icon: '⬡' },
]

function Logo() {
  return (
    <div className="flex items-center gap-2.5 px-4 py-4">
      <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <polygon points="14,2 25,8 25,20 14,26 3,20 3,8" fill="var(--accent)" opacity="0.15"/>
        <polygon points="14,5 22,9.5 22,18.5 14,23 6,18.5 6,9.5" fill="none" stroke="var(--accent)" strokeWidth="1.5"/>
        <text x="14" y="18" textAnchor="middle" fontSize="9" fontWeight="800" fontFamily="monospace" fill="var(--accent)">CF</text>
      </svg>
      <div>
        <div className="font-bold text-sm font-mono leading-tight" style={{ color: 'var(--d-text)' }}>CF Visualizer</div>
        <div className="text-xs font-mono" style={{ color: 'var(--d-dim)', fontSize: 10 }}>codeforces analytics</div>
      </div>
    </div>
  )
}

export default function Layout({ children }) {
  const { state, setSection, toggleTheme, reset } = useApp()
  const { user, activeSection, theme } = state
  const isDark = theme === 'dark'

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: isDark ? 'var(--d-bg)' : 'var(--l-bg)' }}>

      {/* ── Sidebar ── */}
      <aside className="sidebar sidebar-desktop w-52 flex-shrink-0 flex flex-col overflow-y-auto">

        <Logo />

        {/* User card */}
        {user && (
          <div className="mx-3 mb-2 rounded-xl p-3 border"
            style={{ background: isDark ? 'var(--d-bg)' : '#f8f9fc', borderColor: isDark ? 'var(--d-border)' : 'var(--l-border)' }}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full overflow-hidden border-2 flex-shrink-0"
                style={{ borderColor: getRankColor(user.rating) }}>
                <img src={user.avatar} alt={user.handle} className="w-full h-full object-cover"
                  onError={e => e.target.src = 'https://userpic.codeforces.org/no-avatar.jpg'} />
              </div>
              <div className="overflow-hidden min-w-0">
                <div className="text-xs font-bold font-mono truncate"
                  style={{ color: getRankColor(user.rating) }}>{user.handle}</div>
                <div className="text-xs font-mono" style={{ color: isDark ? 'var(--d-muted)' : 'var(--l-muted)' }}>
                  {user.rank}
                </div>
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-lg font-bold font-mono" style={{ color: getRankColor(user.rating) }}>{user.rating}</span>
              <span className="text-xs font-mono" style={{ color: isDark ? 'var(--d-dim)' : 'var(--l-dim)' }}>rating</span>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-2 pb-2 space-y-0.5">
          {NAV.map(item => (
            <button key={item.id} onClick={() => setSection(item.id)}
              className={`nav-item text-left ${activeSection === item.id ? 'active' : ''}`}>
              <span className="text-xs w-4 flex-shrink-0" style={{ opacity: 0.6 }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Footer controls */}
        <div className="px-2 pb-3 pt-2 border-t space-y-0.5"
          style={{ borderColor: isDark ? 'var(--d-border)' : 'var(--l-border)' }}>
          <button onClick={toggleTheme} className="nav-item text-left">
            <span className="text-xs w-4" style={{ opacity: 0.6 }}>{isDark ? '☀' : '◑'}</span>
            {isDark ? 'Light mode' : 'Dark mode'}
          </button>
          {user && (
            <button onClick={reset} className="nav-item text-left"
              style={{ color: '#ef4444' }}>
              <span className="text-xs w-4" style={{ opacity: 0.6 }}>↩</span>
              New search
            </button>
          )}
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {children}
      </div>

      {/* ── Mobile bottom nav ── */}
      <nav className="bottom-nav">
        {NAV.map(item => (
          <button key={item.id} onClick={() => setSection(item.id)}
            className={`bottom-nav-item ${activeSection === item.id ? 'active' : ''}`}>
            <span style={{ fontSize: 14 }}>{item.icon}</span>
            <span>{item.label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
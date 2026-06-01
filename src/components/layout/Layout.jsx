import { useApp } from '../../AppContext.jsx'
import { getRankColor } from '../../lib/analytics.js'

const NAV = [
  { id: 'overview',      icon: '⚡', label: 'Overview' },
  { id: 'submissions',   icon: '📊', label: 'Submissions' },
  { id: 'rating',        icon: '📈', label: 'Rating' },
  { id: 'skills',        icon: '🎯', label: 'Skills' },
  { id: 'contests',      icon: '🏆', label: 'Contests' },
  { id: 'activity',      icon: '🔥', label: 'Activity' },
  { id: 'recommendations',icon: '💡', label: 'Recommendations' },
  { id: 'goals',         icon: '🚀', label: 'Goals' },
  { id: 'compare',       icon: '⚖️', label: 'Compare' },
  { id: 'coach',         icon: '🤖', label: 'AI Coach' },
  { id: 'achievements',  icon: '🏅', label: 'Achievements' },
]

export default function Layout({ children }) {
  const { state, setSection, toggleTheme, reset } = useApp()
  const { user, activeSection, theme } = state

  return (
    <div className={`flex h-screen overflow-hidden ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      {/* Sidebar */}
      <aside className={`w-56 flex-shrink-0 ${theme === 'dark' ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-700'} flex flex-col overflow-y-auto`}>
        {/* Logo */}
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚡</span>
            <div>
              <div className="font-bold text-sm text-slate-100 font-mono">CF Visualizer</div>
              <div className="text-xs text-slate-500 font-mono">v2.0 intelligence</div>
            </div>
          </div>
        </div>

        {/* User mini-card */}
        {user && (
          <div className="p-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full overflow-hidden border-2" style={{ borderColor: getRankColor(user.rating) }}>
                <img src={user.avatar} alt={user.handle} className="w-full h-full object-cover" onError={e => e.target.src = 'https://userpic.codeforces.org/no-avatar.jpg'} />
              </div>
              <div className="overflow-hidden">
                <div className="text-xs font-bold font-mono truncate" style={{ color: getRankColor(user.rating) }}>{user.handle}</div>
                <div className="text-xs text-slate-500 font-mono">{user.rating} rating</div>
              </div>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5">
          {NAV.map(item => (
            <div
              key={item.id}
              onClick={() => setSection(item.id)}
              className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>

        {/* Bottom controls */}
        <div className={`p-3 ${theme === 'dark' ? 'border-t border-slate-800' : 'border-t border-slate-200'} space-y-1`}>
          <button onClick={toggleTheme} className="nav-item w-full text-left">
            <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
          {user && (
            <button onClick={reset} className="nav-item w-full text-left text-rose-400 hover:text-rose-300 hover:bg-rose-500/10">
              <span>🔄</span><span>New search</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}

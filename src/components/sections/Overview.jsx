import { useApp } from '../../AppContext.jsx'
import { getRankColor, getRankClass } from '../../lib/analytics.js'

function StatCard({ label, value, sub, color }) {
  return (
    <div className="stat-card animate-slide-up">
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={color ? { color } : {}}>{value}</div>
      {sub && <div className="text-xs text-slate-500 font-mono">{sub}</div>}
    </div>
  )
}

export default function Overview() {
  const { state, setSection } = useApp()
  const { user, ratingHistory, subStats, contestStats, streak, badges } = state
  if (!user) return null

  const delta = ratingHistory.length >= 2
    ? ratingHistory[ratingHistory.length - 1].newRating - ratingHistory[ratingHistory.length - 2].newRating
    : 0
  const earnedBadges = badges.filter(b => b.earned)
  const totalXP = badges.filter(b => b.earned).reduce((a, b) => a + b.xp, 0)
  const regDate = new Date(user.registrationTimeSeconds * 1000)
  const lastOnline = new Date(user.lastOnlineTimeSeconds * 1000)
  const now = new Date()
  const diffMs = now - lastOnline
  const diffDays = Math.floor(diffMs / 86400000)
  const lastOnlineStr = diffDays === 0 ? 'Today' : diffDays === 1 ? 'Yesterday' : `${diffDays}d ago`
  const isOnline = diffMs < 300000

  return (
    <div className="p-6 space-y-6 max-w-6xl">
      {/* Profile header */}
      <div className="card flex flex-col md:flex-row gap-5 items-start md:items-center">
        <div className="relative">
          <div className="w-20 h-20 rounded-full overflow-hidden border-4" style={{ borderColor: getRankColor(user.rating) }}>
            <img src={user.avatar} alt={user.handle} className="w-full h-full object-cover"
              onError={e => e.target.src = 'https://userpic.codeforces.org/no-avatar.jpg'} />
          </div>
          <div className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-slate-800 ${isOnline ? 'bg-emerald-400' : 'bg-slate-500'}`} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className={`text-2xl font-bold font-mono ${getRankClass(user.rank)}`}>{user.handle}</h2>
            <span className="badge bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">{user.rank}</span>
            {delta !== 0 && (
              <span className={`badge ${delta > 0 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}`}>
                {delta > 0 ? '+' : ''}{delta} last contest
              </span>
            )}
          </div>
          <div className="text-slate-400 font-mono text-sm mt-1 flex flex-wrap gap-3">
            {user.country && <span>📍 {user.country}{user.city ? `, ${user.city}` : ''}</span>}
            <span>📅 Since {regDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
            <span className={isOnline ? 'text-emerald-400' : ''}>{isOnline ? '🟢 Online now' : `🔘 ${lastOnlineStr}`}</span>
            {user.contribution !== 0 && <span className={user.contribution > 0 ? 'text-emerald-400' : 'text-rose-400'}>✏️ {user.contribution > 0 ? '+' : ''}{user.contribution} contribution</span>}
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold font-mono" style={{ color: getRankColor(user.rating) }}>{user.rating}</div>
          <div className="text-xs text-slate-400 font-mono">Max: {user.maxRating} ({user.maxRank})</div>
          <div className="text-xs text-slate-500 font-mono mt-1">{user.friendOfCount} friends</div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Problems Solved" value={subStats?.uniqueSolved ?? 0} sub="unique problems" color="#6366f1" />
        <StatCard label="Accuracy" value={`${subStats?.accuracy ?? 0}%`} sub={`${subStats?.total ?? 0} total submissions`} color="#10b981" />
        <StatCard label="Contests" value={contestStats?.total ?? 0} sub={`${contestStats?.positive ?? 0} positive delta`} color="#f59e0b" />
        <StatCard label="Current Streak" value={`${streak.current}d`} sub={`Best: ${streak.longest} days`} color="#f43f5e" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Avg Contest Delta" value={contestStats ? (contestStats.avgDelta > 0 ? '+' : '') + contestStats.avgDelta : '—'} sub="per contest average" color={contestStats?.avgDelta > 0 ? '#10b981' : '#f43f5e'} />
        <StatCard label="Best Contest Rank" value={contestStats?.bestRank ?? '—'} sub="all time" />
        <StatCard label="Clean Solver" value={`${subStats?.cleanSolverPct ?? 0}%`} sub="first-try AC rate" />
        <StatCard label="Badges Earned" value={`${earnedBadges.length}/${badges.length}`} sub={`${totalXP} XP total`} color="#a78bfa" />
      </div>

      {/* Trend card */}
      {contestStats && (
        <div className="card flex items-center gap-4">
          <div className="text-4xl">
            {contestStats.trend === 'improving' ? '📈' : contestStats.trend === 'declining' ? '📉' : '➡️'}
          </div>
          <div>
            <div className="font-bold text-slate-100">
              Performance trend: <span className={
                contestStats.trend === 'improving' ? 'text-emerald-400' :
                contestStats.trend === 'declining' ? 'text-rose-400' : 'text-amber-400'
              }>{contestStats.trend.charAt(0).toUpperCase() + contestStats.trend.slice(1)}</span>
            </div>
            <div className="text-sm text-slate-400 font-mono">
              {contestStats.longestWinStreak} win streak · {contestStats.longestLoseStreak} loss streak · {contestStats.positiveDeltaRate}% positive delta rate
            </div>
          </div>
          <div className="ml-auto">
            <button onClick={() => setSection('coach')} className="btn-primary text-xs">Ask AI Coach →</button>
          </div>
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'View Rating Graph', section: 'rating', icon: '📈' },
          { label: 'Skill Analysis', section: 'skills', icon: '🎯' },
          { label: 'Get Recommendations', section: 'recommendations', icon: '💡' },
          { label: 'Set a Goal', section: 'goals', icon: '🚀' },
        ].map(({ label, section, icon }) => (
          <button key={section} onClick={() => setSection(section)}
            className="card-sm hover:bg-slate-700 transition-colors text-left flex items-center gap-2">
            <span className="text-lg">{icon}</span>
            <span className="text-sm text-slate-300 font-mono">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

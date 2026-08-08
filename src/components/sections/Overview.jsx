import { useApp } from '../../AppContext.jsx'
import { getRankColor, getRankClass, linearRegression } from '../../lib/analytics.js'
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts'

function Stat({ label, value, sub, color }) {
  return (
    <div className="card flex flex-col gap-1 animate-slide-up">
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={color ? { color } : {}}>{value}</div>
      {sub && <div className="text-xs font-mono" style={{ color: 'var(--d-dim)' }}>{sub}</div>}
    </div>
  )
}

export default function Overview() {
  const { state, setSection } = useApp()
  const { user, ratingHistory, subStats, contestStats, streak, badges, theme } = state
  if (!user) return null

  const isDark = theme === 'dark'
  const dim  = isDark ? 'var(--d-dim)'  : 'var(--l-dim)'
  const muted = isDark ? 'var(--d-muted)' : 'var(--l-muted)'
  const text = isDark ? 'var(--d-text)' : 'var(--l-text)'
  const border = isDark ? 'var(--d-border)' : 'var(--l-border)'
  const card = isDark ? 'var(--d-card)' : '#fff'
  const surf = isDark ? 'var(--d-surface)' : '#f8f9fc'

  const delta = ratingHistory.length >= 2
    ? ratingHistory.at(-1).newRating - ratingHistory.at(-2).newRating : 0
  const isOnline = Date.now() - user.lastOnlineTimeSeconds * 1000 < 300000
  const diffDays = Math.floor((Date.now() - user.lastOnlineTimeSeconds * 1000) / 86400000)
  const lastStr = isOnline ? 'Online now' : diffDays === 0 ? 'Today' : diffDays === 1 ? 'Yesterday' : `${diffDays}d ago`
  const regDate = new Date(user.registrationTimeSeconds * 1000)
  const earnedXP = badges.filter(b => b.earned).reduce((a, b) => a + b.xp, 0)
  const { slope } = linearRegression(ratingHistory, 10)

  // Mini sparkline data
  const sparkData = ratingHistory.slice(-15).map((c, i) => ({ i, r: c.newRating }))

  return (
    <div className="p-5 w-full animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, alignItems: 'start' }}>

      {/* ── LEFT COLUMN ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Profile card */}
        <div className="card" style={{ padding: '20px 24px' }}>
          <div className="flex items-start gap-4">
            <div className="relative flex-shrink-0">
              <div className="rounded-full overflow-hidden border-[3px]"
                style={{ width: 64, height: 64, borderColor: getRankColor(user.rating) }}>
                <img src={user.avatar} alt={user.handle} className="w-full h-full object-cover"
                  onError={e => e.target.src = 'https://userpic.codeforces.org/no-avatar.jpg'} />
              </div>
              <div className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full border-2"
                style={{ background: isOnline ? '#22c55e' : '#6b7280', borderColor: card }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h2 className={`text-2xl font-bold font-mono ${getRankClass(user.rank)}`}>{user.handle}</h2>
                <span className="badge text-xs"
                  style={{ color: 'var(--accent)', background: 'var(--accent-dim)', border: '1px solid rgba(249,115,22,0.25)' }}>
                  {user.rank}
                </span>
                {delta !== 0 && (
                  <span className="badge text-xs"
                    style={{ color: delta > 0 ? '#22c55e' : '#ef4444', background: delta > 0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', border: `1px solid ${delta > 0 ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)'}` }}>
                    {delta > 0 ? '+' : ''}{delta} last contest
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-mono" style={{ color: dim }}>
                {user.country && <span>📍 {user.country}{user.city ? `, ${user.city}` : ''}</span>}
                <span>Since {regDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                <span style={{ color: isOnline ? '#22c55e' : dim }}>{isOnline ? '● ' : '○ '}{lastStr}</span>
                {user.contribution !== 0 && <span style={{ color: user.contribution > 0 ? '#22c55e' : '#ef4444' }}>contrib {user.contribution > 0 ? '+' : ''}{user.contribution}</span>}
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-3xl font-bold font-mono" style={{ color: getRankColor(user.rating) }}>{user.rating}</div>
              <div className="text-xs font-mono mt-0.5" style={{ color: dim }}>Max: {user.maxRating}</div>
              <div className="text-xs font-mono" style={{ color: dim }}>{user.maxRank}</div>
              <div className="text-xs font-mono mt-1" style={{ color: dim }}>{user.friendOfCount} friends</div>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <Stat label="Problems Solved" value={subStats?.uniqueSolved ?? 0} sub="unique problems" color="var(--accent)" />
          <Stat label="Accuracy" value={`${subStats?.accuracy ?? 0}%`} sub={`${subStats?.total ?? 0} submissions`} color="#22c55e" />
          <Stat label="Contests" value={contestStats?.total ?? 0} sub={`${contestStats?.positive ?? 0} wins`} color="#a855f7" />
          <Stat label="Streak" value={`${streak.current}d`} sub={`Best ${streak.longest}d`} color="#f97316" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <Stat label="Avg Delta" value={contestStats ? (contestStats.avgDelta > 0 ? '+' : '') + contestStats.avgDelta : '—'} sub="per contest" color={contestStats?.avgDelta >= 0 ? '#22c55e' : '#ef4444'} />
          <Stat label="Best Rank" value={contestStats?.bestRank ? `#${contestStats.bestRank}` : '—'} sub="all time" />
          <Stat label="Clean Solver" value={`${subStats?.cleanSolverPct ?? 0}%`} sub="first-try AC" color="#06b6d4" />
          <Stat label="XP Earned" value={earnedXP} sub={`${badges.filter(b=>b.earned).length}/${badges.length} badges`} color="#a855f7" />
        </div>

        {/* Trend banner */}
        {contestStats && (
          <div className="card flex items-center gap-5" style={{ padding: '14px 20px' }}>
            <div className="flex-1">
              <div className="font-mono text-sm font-semibold">
                Trend:{' '}
                <span style={{ color: contestStats.trend === 'improving' ? '#22c55e' : contestStats.trend === 'declining' ? '#ef4444' : 'var(--accent)' }}>
                  {contestStats.trend === 'improving' ? '↗ Improving' : contestStats.trend === 'declining' ? '↘ Declining' : '→ Stable'}
                </span>
              </div>
              <div className="text-xs font-mono mt-0.5" style={{ color: dim }}>
                {contestStats.longestWinStreak} win streak · {contestStats.longestLoseStreak} loss streak · {contestStats.positiveDeltaRate}% positive · σ={contestStats.stdDev}
                {slope !== 0 && <span> · {slope > 0 ? '+' : ''}{slope}/contest avg</span>}
              </div>
            </div>
            <button onClick={() => setSection('coach')} className="btn-primary text-xs flex-shrink-0">
              Ask Coach →
            </button>
          </div>
        )}

        {/* Quick nav grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
          {[['Rating Graph', 'rating'], ['Skills', 'skills'], ['Practice Queue', 'recommendations'], ['Set Goal', 'goals']].map(([label, sec]) => (
            <button key={sec} onClick={() => setSection(sec)}
              className="card-sm text-left font-mono text-xs transition-all"
              style={{ color: 'var(--accent)' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(249,115,22,0.5)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = isDark ? 'var(--d-border)' : 'var(--l-border)'}>
              {label} <span style={{ opacity: 0.6 }}>→</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── RIGHT COLUMN ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Mini rating sparkline */}
        {sparkData.length > 2 && (
          <div className="card" style={{ padding: '16px 20px' }}>
            <div className="section-title mb-3">Rating History</div>
            <ResponsiveContainer width="100%" height={120}>
              <AreaChart data={sparkData} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="i" hide />
                <Tooltip contentStyle={{ background: card, border: `1px solid ${border}`, borderRadius: 8, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  formatter={(v) => [v, 'Rating']} labelFormatter={() => ''} />
                <Area type="monotone" dataKey="r" stroke="var(--accent)" strokeWidth={2} fill="url(#grad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
            <div className="flex justify-between text-xs font-mono mt-1" style={{ color: dim }}>
              <span>{ratingHistory.at(0)?.newRating ?? '—'} start</span>
              <span style={{ color: getRankColor(user.rating) }}>{user.rating} now</span>
            </div>
          </div>
        )}

        {/* Top tags */}
        {state.tagStats?.length > 0 && (
          <div className="card" style={{ padding: '16px 20px' }}>
            <div className="section-title mb-3">Top Tags</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {state.tagStats.slice(0, 7).map(t => (
                <div key={t.tag}>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span style={{ color: text }}>{t.tag}</span>
                    <span style={{ color: dim }}>{t.solved}</span>
                  </div>
                  <div style={{ height: 4, background: isDark ? 'var(--d-border)' : '#e5e7ef', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, t.score)}%`, background: 'var(--accent)', borderRadius: 2 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent contests */}
        {ratingHistory.length > 0 && (
          <div className="card" style={{ padding: '16px 20px' }}>
            <div className="section-title mb-3">Recent Contests</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {ratingHistory.slice(-5).reverse().map((c, i) => {
                const d = c.newRating - c.oldRating
                return (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0 text-xs font-mono cf-table"
                    style={{ borderColor: border }}>
                    <span className="truncate pr-2" style={{ color: muted, maxWidth: 160 }}>{c.contestName}</span>
                    <span className="font-bold flex-shrink-0" style={{ color: d >= 0 ? '#22c55e' : '#ef4444' }}>
                      {d >= 0 ? '+' : ''}{d}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Badges earned */}
        <div className="card" style={{ padding: '16px 20px' }}>
          <div className="section-title mb-3">Achievements</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {badges.map(b => (
              <div key={b.id} title={b.desc}
                style={{ fontSize: 20, opacity: b.earned ? 1 : 0.2, cursor: 'default', filter: b.earned ? 'none' : 'grayscale(1)' }}>
                {b.icon}
              </div>
            ))}
          </div>
          <div className="text-xs font-mono mt-3" style={{ color: dim }}>
            {badges.filter(b=>b.earned).length}/{badges.length} earned · {earnedXP} XP
          </div>
        </div>
      </div>
    </div>
  )
}
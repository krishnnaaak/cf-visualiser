import { useApp } from '../../AppContext.jsx'
import { getRankColor } from '../../lib/analytics.js'

function HeatmapCell({ count, date, rankColor }) {
  const intensity = count === 0 ? 0 : count <= 2 ? 0.2 : count <= 5 ? 0.45 : count <= 10 ? 0.7 : 1
  const bg = count === 0 ? '#1e293b' : `${rankColor}${Math.round(intensity * 255).toString(16).padStart(2, '0')}`
  return (
    <div
      className="w-3 h-3 rounded-sm cursor-pointer transition-transform hover:scale-125"
      style={{ background: bg }}
      title={`${date}: ${count} submission${count !== 1 ? 's' : ''}`}
    />
  )
}

export default function Activity() {
  const { state } = useApp()
  const { activity, streak, user, subStats } = state
  if (!activity.length) return <div className="p-6 text-slate-400 font-mono">No activity data.</div>

  const rankColor = getRankColor(user?.rating ?? 1200)

  // Group by week
  const weeks = []
  let week = []
  // Pad start
  const firstDay = new Date(activity[0].date).getDay()
  for (let i = 0; i < firstDay; i++) week.push(null)
  activity.forEach(d => {
    week.push(d)
    if (week.length === 7) { weeks.push(week); week = [] }
  })
  if (week.length) { while (week.length < 7) week.push(null); weeks.push(week) }

  const totalThisYear = activity.reduce((a, d) => a + d.count, 0)
  const activeDays30 = activity.slice(-30).filter(d => d.count > 0).length
  const activeDays90 = activity.slice(-90).filter(d => d.count > 0).length

  const monthLabels = []
  let lastMonth = -1
  weeks.forEach((w, wi) => {
    const d = w.find(d => d)
    if (d) {
      const m = new Date(d.date).getMonth()
      if (m !== lastMonth) { monthLabels.push({ wi, label: new Date(d.date).toLocaleDateString('en-US', { month: 'short' }) }); lastMonth = m }
    }
  })

  // Most productive month
  const monthMap = {}
  activity.forEach(d => {
    const m = d.date.slice(0, 7)
    monthMap[m] = (monthMap[m] ?? 0) + d.count
  })
  const bestMonth = Object.entries(monthMap).sort((a, b) => b[1] - a[1])[0]
  const bestMonthLabel = bestMonth ? new Date(bestMonth[0] + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <h2 className="section-title">🔥 Activity Overview</h2>

      {/* Streak + stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="stat-label">Current Streak</div>
          <div className="stat-value text-amber-400">{streak.current} days</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Longest Streak</div>
          <div className="stat-value text-indigo-400">{streak.longest} days</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active (last 30d)</div>
          <div className="stat-value">{activeDays30}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Submissions (365d)</div>
          <div className="stat-value">{totalThisYear}</div>
        </div>
      </div>

      {/* Heatmap */}
      <div className="card overflow-x-auto">
        <div className="section-title text-base">Submission Calendar</div>
        <div className="relative" style={{ minWidth: '650px' }}>
          {/* Month labels */}
          <div className="flex gap-1 mb-1" style={{ paddingLeft: '28px' }}>
            {weeks.map((_, wi) => {
              const ml = monthLabels.find(m => m.wi === wi)
              return <div key={wi} className="w-3 text-xs text-slate-500 font-mono" style={{ fontSize: '9px' }}>{ml?.label ?? ''}</div>
            })}
          </div>
          <div className="flex gap-1">
            {/* Day labels */}
            <div className="flex flex-col gap-1 mr-1">
              {['S','M','T','W','T','F','S'].map((d, i) => (
                <div key={i} className="w-3 h-3 flex items-center justify-center text-slate-600" style={{ fontSize: '8px', fontFamily: 'JetBrains Mono' }}>{i % 2 === 1 ? d : ''}</div>
              ))}
            </div>
            {weeks.map((w, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {w.map((d, di) => d
                  ? <HeatmapCell key={di} count={d.count} date={d.date} rankColor={rankColor} />
                  : <div key={di} className="w-3 h-3" />
                )}
              </div>
            ))}
          </div>
          {/* Legend */}
          <div className="flex items-center gap-1 mt-3 justify-end">
            <span className="text-xs text-slate-500 font-mono mr-1">Less</span>
            {[0, 0.2, 0.45, 0.7, 1].map((intensity, i) => (
              <div key={i} className="w-3 h-3 rounded-sm"
                style={{ background: intensity === 0 ? '#1e293b' : `${rankColor}${Math.round(intensity * 255).toString(16).padStart(2, '0')}` }} />
            ))}
            <span className="text-xs text-slate-500 font-mono ml-1">More</span>
          </div>
        </div>
      </div>

      {/* Extra stats */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="card">
          <div className="section-title text-base">📅 Stats Summary</div>
          <div className="space-y-2">
            {[
              { label: 'Active days (last 90d)', value: activeDays90 },
              { label: 'Most productive month', value: bestMonthLabel },
              { label: 'Best month submissions', value: bestMonth?.[1] ?? 0 },
              { label: 'Avg daily (last 30d)', value: activeDays30 ? (activity.slice(-30).reduce((a, d) => a + d.count, 0) / 30).toFixed(1) : '0' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center py-1.5 border-b border-slate-700 last:border-0">
                <span className="text-sm text-slate-400 font-mono">{label}</span>
                <span className="font-mono font-bold text-sm text-slate-100">{value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="section-title text-base">🔥 Streak Info</div>
          <div className="space-y-4">
            <div className="text-center py-4">
              <div className="text-5xl font-bold font-mono text-amber-400">{streak.current}</div>
              <div className="text-sm text-slate-400 font-mono mt-1">day streak</div>
            </div>
            <div className="flex justify-between text-sm font-mono">
              <div className="text-center">
                <div className="text-xl font-bold text-indigo-400">{streak.longest}</div>
                <div className="text-slate-500 text-xs">longest ever</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-emerald-400">{activeDays30}</div>
                <div className="text-slate-500 text-xs">active last 30d</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-slate-300">{activeDays90}</div>
                <div className="text-slate-500 text-xs">active last 90d</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

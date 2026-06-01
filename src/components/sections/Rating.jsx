import { useState } from 'react'
import { useApp } from '../../AppContext.jsx'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts'
import { linearRegression, getRankColor, RANK_THRESHOLDS } from '../../lib/analytics.js'

const RANK_BANDS = [
  { name: 'Newbie',    min: 0,    max: 1200, color: 'rgba(128,128,128,0.08)' },
  { name: 'Pupil',     min: 1200, max: 1400, color: 'rgba(0,128,0,0.08)' },
  { name: 'Specialist',min: 1400, max: 1600, color: 'rgba(3,168,158,0.08)' },
  { name: 'Expert',    min: 1600, max: 1900, color: 'rgba(68,68,255,0.08)' },
  { name: 'CM',        min: 1900, max: 2100, color: 'rgba(170,0,170,0.08)' },
  { name: 'Master',    min: 2100, max: 2400, color: 'rgba(255,140,0,0.08)' },
  { name: 'GM',        min: 2400, max: 4000, color: 'rgba(255,0,0,0.08)' },
]

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  if (!d.contest) return null
  const delta = d.newRating - d.oldRating
  return (
    <div className="bg-slate-800 border border-slate-600 rounded-lg p-3 text-xs font-mono shadow-xl">
      <div className="text-slate-200 font-bold mb-1">{d.contest}</div>
      <div className="text-slate-400">{new Date(d.time * 1000).toLocaleDateString()}</div>
      <div className="mt-1">Rating: <span style={{ color: getRankColor(d.newRating) }}>{d.newRating}</span></div>
      <div className={delta >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{delta >= 0 ? '+' : ''}{delta}</div>
      <div className="text-slate-400">Rank #{d.rank}</div>
    </div>
  )
}

export default function Rating() {
  const { state } = useApp()
  const { ratingHistory, user } = state
  const [futureN, setFutureN] = useState(5)
  const [targetRating, setTargetRating] = useState(user?.rating ? user.rating + 200 : 1600)

  if (!ratingHistory.length) return <div className="p-6 text-slate-400 font-mono">No rating history.</div>

  const { slope, base } = linearRegression(ratingHistory, 10)
  const n = ratingHistory.length

  const historicData = ratingHistory.map((c, i) => ({
    i, newRating: c.newRating, oldRating: c.oldRating,
    contest: c.contestName, time: c.ratingUpdateTimeSeconds, rank: c.rank,
    predicted: null,
  }))

  const futureData = Array.from({ length: futureN }, (_, j) => ({
    i: n + j,
    newRating: null,
    predicted: Math.round(base + slope * (n + j - n + 1)),
    contest: `Future ${j + 1}`,
    rank: null, time: null, oldRating: null,
  }))

  const allData = [...historicData, ...futureData]
  const minR = Math.min(...ratingHistory.map(c => c.newRating)) - 100
  const maxR = Math.max(...ratingHistory.map(c => c.newRating)) + 100

  const contestsToTarget = slope > 0 ? Math.ceil((targetRating - (ratingHistory.at(-1)?.newRating ?? 0)) / slope) : null

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <h2 className="section-title">📈 Rating History & Prediction</h2>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="stat-label">Current Rating</div>
          <div className="stat-value" style={{ color: getRankColor(user?.rating ?? 0) }}>{user?.rating}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Max Rating</div>
          <div className="stat-value" style={{ color: getRankColor(user?.maxRating ?? 0) }}>{user?.maxRating}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Trend (last 10)</div>
          <div className={`stat-value ${slope > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{slope > 0 ? '+' : ''}{slope}/contest</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Contests</div>
          <div className="stat-value">{ratingHistory.length}</div>
        </div>
      </div>

      {/* Main chart */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <div className="section-title text-base mb-0">Rating Progression</div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400">Predict</span>
            <input type="range" min={1} max={20} value={futureN} onChange={e => setFutureN(+e.target.value)} className="w-20" />
            <span className="text-indigo-400">+{futureN}</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={allData} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
            {RANK_BANDS.map(b => (
              <ReferenceLine key={b.name} y={b.min} stroke={b.color} strokeWidth={1} label={{ value: b.name, fill: '#475569', fontSize: 9, position: 'right' }} />
            ))}
            <XAxis dataKey="i" tick={false} />
            <YAxis domain={[minR, maxR + 200]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="newRating" stroke="#6366f1" strokeWidth={2} dot={false} connectNulls={false} />
            <Line type="monotone" dataKey="predicted" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" dot={false} connectNulls />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-2 text-xs font-mono">
          <div className="flex items-center gap-1"><div className="w-4 h-0.5 bg-indigo-500" /><span className="text-slate-400">Actual</span></div>
          <div className="flex items-center gap-1"><div className="w-4 h-0.5 bg-amber-500 border-dashed" style={{borderTop:'2px dashed #f59e0b',height:0}} /><span className="text-slate-400">Predicted</span></div>
        </div>
      </div>

      {/* Prediction calculator */}
      <div className="card">
        <div className="section-title text-base">🔮 Target Rating Calculator</div>
        <div className="flex gap-4 items-end flex-wrap">
          <div>
            <div className="stat-label mb-1">Target Rating</div>
            <input type="number" value={targetRating} onChange={e => setTargetRating(+e.target.value)}
              className="input w-32" step={100} />
          </div>
          <div className="flex-1">
            {slope > 0 && contestsToTarget !== null ? (
              <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-lg p-4">
                <div className="text-indigo-300 font-mono text-sm">
                  At your current pace of <span className="text-emerald-400 font-bold">+{slope}/contest</span>,
                  you need approximately <span className="text-amber-400 font-bold text-lg">{Math.max(0, contestsToTarget)} more contests</span> to reach {targetRating}.
                </div>
              </div>
            ) : slope <= 0 ? (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-4 text-rose-300 font-mono text-sm">
                Your recent trend is declining. Focus on consistency to turn this around.
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Recent contests table */}
      <div className="card">
        <div className="section-title text-base">Recent Contests</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-mono">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-700">
                <th className="pb-2 font-medium">Contest</th>
                <th className="pb-2 font-medium">Rank</th>
                <th className="pb-2 font-medium">Change</th>
                <th className="pb-2 font-medium">Rating</th>
              </tr>
            </thead>
            <tbody>
              {ratingHistory.slice(-15).reverse().map((c, i) => {
                const delta = c.newRating - c.oldRating
                return (
                  <tr key={i} className="border-b border-slate-800 hover:bg-slate-700/30">
                    <td className="py-2 text-slate-300 max-w-xs truncate pr-4">{c.contestName}</td>
                    <td className="py-2 text-slate-400">#{c.rank}</td>
                    <td className={`py-2 font-bold ${delta > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{delta > 0 ? '+' : ''}{delta}</td>
                    <td className="py-2" style={{ color: getRankColor(c.newRating) }}>{c.newRating}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

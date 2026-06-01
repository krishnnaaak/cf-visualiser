import { useEffect } from 'react'
import { useApp } from '../../AppContext.jsx'
import { recommendProblems } from '../../lib/analytics.js'

export default function Recommendations() {
  const { state, loadProblems } = useApp()
  const { allProblems, submissions, user, tagStats } = state

  useEffect(() => { loadProblems() }, [loadProblems])

  if (!user) return null
  if (!allProblems.length) return (
    <div className="p-6">
      <h2 className="section-title">💡 Smart Recommendations</h2>
      <div className="card text-center py-10">
        <div className="text-slate-400 font-mono animate-pulse">Loading problem database…</div>
        <div className="text-xs text-slate-600 font-mono mt-2">This may take a moment (fetching ~9000 problems)</div>
      </div>
    </div>
  )

  const daily = recommendProblems(allProblems, submissions, user.rating, tagStats, 3)
  const weakness = recommendProblems(allProblems, submissions, user.rating, tagStats.filter(t => t.level === 'Beginner' || t.level === 'Developing'), 10)
  const growth = recommendProblems(allProblems, submissions, user.rating, tagStats, 5)

  const ProblemCard = ({ p, highlight }) => (
    <a
      href={`https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`}
      target="_blank" rel="noreferrer"
      className={`block rounded-lg p-4 border transition-all hover:border-indigo-500/50 hover:bg-slate-700/50 ${highlight ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-900 border-slate-700'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="text-sm font-mono font-bold text-slate-100">{p.name}</div>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {p.tags?.slice(0, 4).map(t => <span key={t} className="badge bg-slate-700 text-slate-400 text-xs">{t}</span>)}
          </div>
          <div className="text-xs text-slate-500 font-mono mt-1.5 italic">↳ {p.reason}</div>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="font-mono font-bold text-amber-400 text-sm">{p.rating}</div>
          <div className="text-xs text-slate-600 font-mono">{p.contestId}/{p.index}</div>
        </div>
      </div>
    </a>
  )

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <h2 className="section-title">💡 Smart Problem Recommendations</h2>
      <div className="text-xs text-slate-500 font-mono bg-slate-800/50 rounded-lg px-3 py-2 border border-slate-700">
        Problems scored by: weak tag (+3), growth zone rating {user.rating+100}–{user.rating+250} (+2), strong tag (-1). Already solved problems excluded.
      </div>

      {/* Daily focus */}
      <div className="card">
        <div className="section-title text-base">🌟 Today's Focus (Top 3)</div>
        <div className="space-y-3">
          {daily.map((p, i) => <ProblemCard key={i} p={p} highlight={i === 0} />)}
        </div>
      </div>

      {/* Fix weakness */}
      <div className="card">
        <div className="section-title text-base">🔧 Fix Your Weakness (10 Problems)</div>
        <div className="space-y-2">
          {weakness.map((p, i) => <ProblemCard key={i} p={p} />)}
        </div>
      </div>

      {/* Growth zone */}
      <div className="card">
        <div className="section-title text-base">📈 Growth Zone Practice (5 Problems)</div>
        <div className="space-y-2">
          {growth.map((p, i) => <ProblemCard key={i} p={p} />)}
        </div>
      </div>
    </div>
  )
}

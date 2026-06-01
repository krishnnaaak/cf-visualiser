import { useState } from 'react'
import { useApp } from '../../AppContext.jsx'
import { linearRegression } from '../../lib/analytics.js'

const TARGET_RANKS = [
  { name: 'Specialist',      rating: 1400 },
  { name: 'Expert',          rating: 1600 },
  { name: 'Candidate Master',rating: 1900 },
  { name: 'Master',          rating: 2100 },
  { name: 'Grandmaster',     rating: 2400 },
]

const SKILLS_FOR_RANK = {
  'Specialist':       [['implementation', 30], ['math', 20], ['greedy', 20], ['brute force', 15]],
  'Expert':           [['dp', 25], ['graphs', 20], ['binary search', 20], ['number theory', 15], ['sorting', 20]],
  'Candidate Master': [['dp', 50], ['graphs', 40], ['data structures', 30], ['divide and conquer', 15]],
  'Master':           [['dp', 80], ['graphs', 60], ['segment tree', 20], ['flows', 15], ['strings', 30]],
  'Grandmaster':      [['dp', 150], ['graphs', 100], ['segment tree', 50], ['flows', 40], ['geometry', 20]],
}

export default function Goals() {
  const { state } = useApp()
  const { user, ratingHistory, tagStats } = state
  const [selectedRank, setSelectedRank] = useState(null)

  if (!user) return null

  const current = user.rating
  const { slope } = linearRegression(ratingHistory, 10)

  const tagSolvedMap = Object.fromEntries(tagStats.map(t => [t.tag, t.solved]))

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <h2 className="section-title">🚀 Goal Tracker & Roadmap</h2>

      {/* Target selector */}
      <div className="card">
        <div className="section-title text-base">Select Your Target Rank</div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {TARGET_RANKS.map(r => {
            const gap = r.rating - current
            const done = current >= r.rating
            return (
              <button key={r.name} onClick={() => setSelectedRank(r)}
                className={`rounded-lg p-3 border text-center transition-all ${
                  done ? 'border-emerald-500/40 bg-emerald-500/10 cursor-default'
                  : selectedRank?.name === r.name ? 'border-indigo-500 bg-indigo-500/20'
                  : 'border-slate-700 bg-slate-900 hover:border-slate-500'
                }`}>
                <div className="text-xs font-mono font-bold text-slate-100">{r.name}</div>
                <div className="text-xs text-slate-500 font-mono mt-1">{r.rating}+</div>
                {done ? <div className="text-xs text-emerald-400 font-mono mt-1">✓ Achieved</div>
                : <div className="text-xs text-amber-400 font-mono mt-1">+{gap} needed</div>}
              </button>
            )
          })}
        </div>
      </div>

      {selectedRank && current < selectedRank.rating && (() => {
        const gap = selectedRank.rating - current
        const contestsNeeded = slope > 0 ? Math.ceil(gap / slope) : null
        const weeksNeeded = contestsNeeded ? Math.ceil(contestsNeeded * 2.5) : null
        const skills = SKILLS_FOR_RANK[selectedRank.name] ?? []

        return (
          <>
            {/* Progress overview */}
            <div className="card bg-indigo-500/10 border-indigo-500/30">
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                <div className="flex-1">
                  <div className="text-lg font-bold text-slate-100 font-mono">
                    Path to <span className="text-indigo-400">{selectedRank.name}</span>
                  </div>
                  <div className="text-slate-400 font-mono text-sm mt-1">
                    You need <span className="text-amber-400 font-bold">+{gap} rating</span>
                    {contestsNeeded && <span> · ~<span className="text-emerald-400 font-bold">{contestsNeeded} contests</span> at current pace</span>}
                    {weeksNeeded && <span> · ~<span className="text-indigo-400 font-bold">{weeksNeeded} weeks</span></span>}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold font-mono text-amber-400">{Math.round((current - (selectedRank.rating - gap)) / gap * 100)}%</div>
                  <div className="text-xs text-slate-500 font-mono">of the way there</div>
                </div>
              </div>
              <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.round(current / selectedRank.rating * 100))}%` }} />
              </div>
            </div>

            {/* Skills checklist */}
            <div className="card">
              <div className="section-title text-base">✅ Skills Checklist for {selectedRank.name}</div>
              <div className="space-y-3">
                {skills.map(([tag, required]) => {
                  const current_count = tagSolvedMap[tag] ?? 0
                  const pct = Math.min(100, Math.round(current_count / required * 100))
                  const done = current_count >= required
                  return (
                    <div key={tag}>
                      <div className="flex justify-between text-xs font-mono mb-1">
                        <span className={done ? 'text-emerald-400' : 'text-slate-300'}>{done ? '✓ ' : ''}{tag}</span>
                        <span className="text-slate-400">{current_count}/{required}</span>
                      </div>
                      <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: done ? '#10b981' : '#6366f1' }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* 4-week sprint */}
            <div className="card">
              <div className="section-title text-base">📅 4-Week Sprint Plan</div>
              <div className="grid md:grid-cols-2 gap-3">
                {[
                  { week: 1, focus: skills[0]?.[0] ?? 'implementation', count: 10, goal: 'Build foundations' },
                  { week: 2, focus: skills[1]?.[0] ?? 'math', count: 12, goal: 'Expand toolkit' },
                  { week: 3, focus: skills[2]?.[0] ?? 'greedy', count: 12, goal: 'Strengthen weak points' },
                  { week: 4, focus: 'contest simulation', count: 2, goal: 'Apply in contest', isContest: true },
                ].map(({ week, focus, count, goal, isContest }) => (
                  <div key={week} className="bg-slate-900 rounded-lg p-3 border border-slate-700">
                    <div className="text-xs font-mono text-indigo-400 mb-1">Week {week}</div>
                    <div className="font-bold text-sm text-slate-100 font-mono">{goal}</div>
                    <div className="text-xs text-slate-400 font-mono mt-1">
                      {isContest ? `Participate in ${count} contests` : `Solve ${count} ${focus} problems`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )
      })()}

      {selectedRank && current >= selectedRank.rating && (
        <div className="card text-center py-8 bg-emerald-500/10 border-emerald-500/30">
          <div className="text-4xl mb-3">🎉</div>
          <div className="text-xl font-bold text-emerald-400 font-mono">Already Achieved!</div>
          <div className="text-slate-400 font-mono text-sm mt-1">You've surpassed {selectedRank.name} with a rating of {current}.</div>
          <div className="mt-3 text-slate-300 font-mono text-sm">Pick a higher target rank to continue your journey.</div>
        </div>
      )}
    </div>
  )
}

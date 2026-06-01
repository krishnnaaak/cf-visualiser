import { useApp } from '../../AppContext.jsx'

export default function Achievements() {
  const { state } = useApp()
  const { badges, subStats } = state

  const earned = badges.filter(b => b.earned)
  const totalXP = earned.reduce((a, b) => a + b.xp, 0)
  const level = Math.floor(totalXP / 100) + 1

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <h2 className="section-title">🏅 Achievements</h2>

      {/* XP bar */}
      <div className="card">
        <div className="flex justify-between items-center mb-3">
          <div>
            <div className="text-lg font-bold font-mono text-slate-100">Level {level}</div>
            <div className="text-xs text-slate-500 font-mono">{totalXP} XP total</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold font-mono text-amber-400">{earned.length}/{badges.length}</div>
            <div className="text-xs text-slate-500 font-mono">badges earned</div>
          </div>
        </div>
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-amber-400 rounded-full transition-all"
            style={{ width: `${Math.min(100, (totalXP % 100))}%` }} />
        </div>
        <div className="text-xs text-slate-500 font-mono mt-1">{100 - (totalXP % 100)} XP to Level {level + 1}</div>
      </div>

      {/* Badge grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {badges.map(b => (
          <div key={b.id} className={`card-sm flex items-center gap-3 transition-all ${b.earned ? 'border-indigo-500/40 bg-indigo-500/5' : 'opacity-40 grayscale'}`}>
            <div className="text-3xl">{b.icon}</div>
            <div className="flex-1">
              <div className="font-bold text-sm font-mono text-slate-100">{b.name}</div>
              <div className="text-xs text-slate-400 font-mono">{b.desc}</div>
              <div className={`text-xs font-mono mt-1 ${b.earned ? 'text-amber-400' : 'text-slate-600'}`}>+{b.xp} XP</div>
            </div>
            {b.earned && <div className="text-emerald-400 text-lg">✓</div>}
          </div>
        ))}
      </div>

      {/* Progress towards unearned */}
      <div className="card">
        <div className="section-title text-base">Next Badges to Unlock</div>
        <div className="space-y-3">
          {badges.filter(b => !b.earned).slice(0, 4).map(b => (
            <div key={b.id} className="flex items-center gap-3">
              <div className="text-2xl opacity-40">{b.icon}</div>
              <div className="flex-1">
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-slate-300">{b.name}</span>
                  <span className="text-slate-500">+{b.xp} XP</span>
                </div>
                <div className="text-xs text-slate-500 font-mono">{b.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

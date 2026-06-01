import { useApp } from '../../AppContext.jsx'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts'

const LEVEL_COLORS = { Beginner: '#f43f5e', Developing: '#f59e0b', Proficient: '#10b981', Expert: '#6366f1', Master: '#a78bfa' }

export default function Skills() {
  const { state } = useApp()
  const { tagStats } = state
  if (!tagStats.length) return <div className="p-6 text-slate-400 font-mono">No skill data.</div>

  const top10 = tagStats.slice(0, 10)
  const weakTags = tagStats.filter(t => t.level === 'Beginner' || t.level === 'Developing').slice(0, 6)
  const strongTags = tagStats.filter(t => t.level === 'Expert' || t.level === 'Master').slice(0, 6)

  const radarData = top10.map(t => ({ tag: t.tag.length > 12 ? t.tag.slice(0, 12) + '…' : t.tag, score: t.score }))

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      <h2 className="section-title">🎯 Skill Analysis</h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Radar */}
        <div className="card">
          <div className="section-title text-base">Skill Radar (Top 10 Tags)</div>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="tag" tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
              <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Mastery levels */}
        <div className="card">
          <div className="section-title text-base">Tag Mastery Levels</div>
          <div className="space-y-2 overflow-y-auto max-h-64">
            {tagStats.slice(0, 15).map(t => (
              <div key={t.tag}>
                <div className="flex justify-between text-xs font-mono mb-0.5">
                  <span className="text-slate-300">{t.tag}</span>
                  <span style={{ color: LEVEL_COLORS[t.level] }}>{t.level}</span>
                </div>
                <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${t.score}%`, background: LEVEL_COLORS[t.level] }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bar chart */}
      <div className="card">
        <div className="section-title text-base">Problems Solved per Tag (Top 20)</div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={tagStats.slice(0, 20)} layout="vertical" margin={{ left: 100, right: 20 }}>
            <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis type="category" dataKey="tag" tick={{ fill: '#94a3b8', fontSize: 11, fontFamily: 'JetBrains Mono' }} width={100} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', fontFamily: 'JetBrains Mono', fontSize: 12 }} />
            <Bar dataKey="solved" fill="#6366f1" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Weak areas */}
        <div className="card">
          <div className="section-title text-base">⚠️ Weak Areas</div>
          {weakTags.length === 0 ? <p className="text-slate-400 font-mono text-sm">No major weak areas detected!</p> : (
            <div className="space-y-2">
              {weakTags.map(t => (
                <div key={t.tag} className="flex items-center justify-between bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                  <span className="text-sm font-mono text-slate-200">{t.tag}</span>
                  <div className="text-right">
                    <span className="badge bg-rose-500/20 text-rose-300">{t.solved} solved</span>
                    <div className="text-xs text-slate-500 font-mono">{t.attempted} attempted</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Strong areas */}
        <div className="card">
          <div className="section-title text-base">💪 Strong Areas</div>
          {strongTags.length === 0 ? <p className="text-slate-400 font-mono text-sm">Keep practicing to develop strengths!</p> : (
            <div className="space-y-2">
              {strongTags.map(t => (
                <div key={t.tag} className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
                  <span className="text-sm font-mono text-slate-200">{t.tag}</span>
                  <div className="text-right">
                    <span className="badge bg-emerald-500/20 text-emerald-300">{t.solved} solved</span>
                    <div className="text-xs text-slate-500 font-mono">avg {t.avgDiff}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

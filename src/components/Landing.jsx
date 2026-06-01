import { useState } from 'react'
import { useApp } from '../AppContext.jsx'

export default function Landing() {
  const { state, loadProfile } = useApp()
  const { theme } = state
  const [handle, setHandle] = useState('')

  const go = (e) => {
    e.preventDefault()
    if (handle.trim()) loadProfile(handle.trim())
  }

  const demo = () => loadProfile('tourist')

  return (
    <div className={`min-h-screen flex items-center justify-center p-6 ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-100'}`}>
      <div className={`w-full max-w-md ${theme === 'dark' ? '' : ''}`}>
        {/* Title */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">⚡</div>
          <h1 className="text-3xl font-bold text-slate-100 mb-2 font-sans">CF Visualizer</h1>
          <p className="text-slate-400 font-mono text-sm">AI-powered competitive programming intelligence</p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {[
            ['📊','Deep Analytics'],['📈','Rating Prediction'],
            ['🤖','AI Coach'],['💡','Smart Recs'],
            ['🎯','Skill Radar'],['🏆','Achievements'],
          ].map(([icon, label]) => (
            <div key={label} className="card-sm flex items-center gap-2">
              <span className="text-lg">{icon}</span>
              <span className="text-xs text-slate-300 font-mono">{label}</span>
            </div>
          ))}
        </div>

        {/* Search */}
        <form onSubmit={go} className="space-y-3">
          <input
            className="input w-full text-base"
            placeholder="Enter Codeforces handle…"
            value={handle}
            onChange={e => setHandle(e.target.value)}
            disabled={state.loading}
          />
          {state.error && (
            <div className="text-rose-400 text-sm font-mono bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
              ❌ {state.error}
            </div>
          )}
          {state.loading ? (
            <div className="card text-center">
              <div className="text-indigo-400 font-mono text-sm animate-pulse">{state.loadingStep}</div>
            </div>
          ) : (
            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1" disabled={!handle.trim()}>
                Analyze Profile →
              </button>
              <button type="button" onClick={demo} className="btn-ghost px-3 text-xs">
                Try demo
              </button>
            </div>
          )}
        </form>

        <p className="text-center text-xs text-slate-600 font-mono mt-6">
          Data cached for 1 hour • Uses public Codeforces API
        </p>
      </div>
    </div>
  )
}

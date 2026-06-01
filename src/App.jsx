import { AppProvider, useApp } from './AppContext.jsx'
import Landing from './components/Landing.jsx'
import Layout from './components/layout/Layout.jsx'
import Overview from './components/sections/Overview.jsx'
import Submissions from './components/sections/Submissions.jsx'
import Rating from './components/sections/Rating.jsx'
import Skills from './components/sections/Skills.jsx'
import Contests from './components/sections/Contests.jsx'
import Activity from './components/sections/Activity.jsx'
import Recommendations from './components/sections/Recommendations.jsx'
import Goals from './components/sections/Goals.jsx'
import Compare from './components/sections/Compare.jsx'
import Coach from './components/sections/Coach.jsx'
import Achievements from './components/sections/Achievements.jsx'

const SECTIONS = {
  overview: Overview,
  submissions: Submissions,
  rating: Rating,
  skills: Skills,
  contests: Contests,
  activity: Activity,
  recommendations: Recommendations,
  goals: Goals,
  compare: Compare,
  coach: Coach,
  achievements: Achievements,
}

function HeaderBar() {
  const { state, loadProfile } = useApp()
  const { user, loading, loadingStep, theme } = state
  const [q, setQ] = React.useState('')

  const go = (e) => { e.preventDefault(); if (q.trim()) loadProfile(q.trim()) }

  if (!user) return null
  return (
    <div className={`sticky top-0 z-10 backdrop-blur px-6 py-3 flex items-center gap-4 ${theme === 'dark' ? 'bg-slate-900/90 border-b border-slate-800 text-slate-100' : 'bg-white/90 border-b border-slate-200 text-slate-900'}`}>
      <form onSubmit={go} className="flex gap-2 flex-1 max-w-sm">
        <input className="input flex-1 text-sm h-8 py-1" placeholder="Search another handle…" value={q} onChange={e => setQ(e.target.value)} />
        <button type="submit" className="btn-primary text-xs px-3 h-8">Go</button>
      </form>
      {loading && <span className="text-xs text-indigo-400 font-mono animate-pulse">{loadingStep}</span>}
      <a href={`https://codeforces.com/profile/${user.handle}`} target="_blank" rel="noreferrer"
        className="ml-auto text-xs text-slate-500 font-mono hover:text-slate-300">↗ CF Profile</a>
    </div>
  )
}

import React from 'react'

function Inner() {
  const { state } = useApp()
  const { user, activeSection } = state

  if (!user) return <Landing />

  const Section = SECTIONS[activeSection] ?? Overview

  return (
    <Layout>
      <HeaderBar />
      <Section />
    </Layout>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Inner />
    </AppProvider>
  )
}

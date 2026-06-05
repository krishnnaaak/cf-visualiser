import React, { useState } from 'react'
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
  overview: Overview, submissions: Submissions, rating: Rating,
  skills: Skills, contests: Contests, activity: Activity,
  recommendations: Recommendations, goals: Goals,
  compare: Compare, coach: Coach, achievements: Achievements,
}

function TopBar() {
  const { state, loadProfile } = useApp()
  const [q, setQ] = useState('')
  const isDark = state.theme === 'dark'

  const go = (e) => { e.preventDefault(); if (q.trim()) { loadProfile(q.trim()); setQ('') } }

  return (
    <div className="topbar sticky top-0 z-10 px-5 h-12 flex items-center gap-4 flex-shrink-0">
      <form onSubmit={go} className="flex gap-2" style={{ width: 320 }}>
        <input className="input flex-1 h-8 text-xs py-0"
          placeholder="Search another handle…"
          value={q} onChange={e => setQ(e.target.value)} />
        <button type="submit" className="btn-primary text-xs h-8 px-3 flex-shrink-0">Go</button>
      </form>

      {state.loading && (
        <span className="text-xs font-mono" style={{ color: 'var(--accent)', animation: 'shimmer 1.5s ease-in-out infinite' }}>
          {state.loadingStep}
        </span>
      )}

      <div className="ml-auto flex items-center gap-4 text-xs font-mono"
        style={{ color: isDark ? 'var(--d-dim)' : 'var(--l-dim)' }}>
        {state.user && <>
          <span>{state.user.handle}</span>
          <a href={`https://codeforces.com/profile/${state.user.handle}`}
            target="_blank" rel="noreferrer"
            style={{ color: 'var(--accent)' }}>
            CF Profile ↗
          </a>
        </>}
      </div>
    </div>
  )
}

function Inner() {
  const { state } = useApp()
  const { user, activeSection } = state
  if (!user) return <Landing />
  const Section = SECTIONS[activeSection] ?? Overview
  return (
    <Layout>
      <TopBar />
      <div className="flex-1 overflow-y-auto main-content">
        <Section />
      </div>
    </Layout>
  )
}

export default function App() {
  return <AppProvider><Inner /></AppProvider>
}
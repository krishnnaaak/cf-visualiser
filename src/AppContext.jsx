import { createContext, useContext, useReducer, useCallback, useEffect } from 'react'
import { cfApi, computeSubmissions, computeTagStats, computeContestAnalytics, computeActivity, computeStreak, computeBadges } from './lib/analytics.js'

const Ctx = createContext(null)

const init = {
  handle: '', user: null, ratingHistory: [], submissions: [], allProblems: [],
  tagStats: [], contestStats: null, subStats: null, activity: [], streak: { current: 0, longest: 0 },
  badges: [], compareUsers: {}, activeSection: 'overview',
  loading: false, loadingStep: '', error: null, theme: 'dark',
  coachMessages: [], coachLoading: false,
}

function reduce(state, action) {
  switch (action.type) {
    case 'LOADING': return { ...state, loading: true, loadingStep: action.step, error: null }
    case 'ERROR':   return { ...state, loading: false, error: action.msg }
    case 'SECTION': return { ...state, activeSection: action.section }
    case 'THEME':   return { ...state, theme: action.theme }
    case 'RESET':   return { ...init, theme: state.theme }
    case 'PROBLEMS': return { ...state, allProblems: action.problems }
    case 'COACH_MSG': return { ...state, coachMessages: [...state.coachMessages, action.msg] }
    case 'COACH_LOADING': return { ...state, coachLoading: action.val }
    case 'COMPARE_ADD': return { ...state, compareUsers: { ...state.compareUsers, [action.handle]: { user: action.user, history: action.history } } }
    case 'COMPARE_REMOVE': {
      const c = { ...state.compareUsers }; delete c[action.handle]
      return { ...state, compareUsers: c }
    }
    case 'RESTORE': return { ...state, ...action.payload }
    case 'DATA': {
      const tagStats = computeTagStats(action.submissions)
      const contestStats = computeContestAnalytics(action.ratingHistory)
      const subStats = computeSubmissions(action.submissions)
      const activity = computeActivity(action.submissions)
      const streak = computeStreak(activity)
      const badges = computeBadges(action.submissions, action.ratingHistory, subStats, streak)
      return {
        ...state, loading: false, error: null,
        user: action.user, handle: action.user.handle,
        ratingHistory: action.ratingHistory, submissions: action.submissions,
        tagStats, contestStats, subStats, activity, streak, badges
      }
    }
    default: return state
  }
}

// Keys to persist in sessionStorage (survive refresh, not tab close)
const PERSIST_KEYS = ['handle', 'user', 'ratingHistory', 'submissions', 'tagStats',
  'contestStats', 'subStats', 'activity', 'streak', 'badges', 'activeSection', 'theme']

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reduce, init)

  // Restore from sessionStorage on mount
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('cf_app_state')
      if (saved) {
        const parsed = JSON.parse(saved)
        dispatch({ type: 'RESTORE', payload: parsed })
        // Restore theme class
        document.documentElement.classList.toggle('dark', parsed.theme !== 'light')
      } else {
        document.documentElement.classList.add('dark')
      }
    } catch {}
  }, [])

  // Save to sessionStorage whenever key state changes
  useEffect(() => {
    if (!state.user) return // Don't save empty state
    try {
      const toSave = {}
      PERSIST_KEYS.forEach(k => { toSave[k] = state[k] })
      sessionStorage.setItem('cf_app_state', JSON.stringify(toSave))
    } catch {}
  }, [state.user, state.activeSection, state.theme, state.ratingHistory])

  const loadProfile = useCallback(async (handle) => {
    dispatch({ type: 'LOADING', step: 'Fetching profile…' })
    try {
      const user = await cfApi.user(handle)
      dispatch({ type: 'LOADING', step: 'Loading contest history…' })
      const ratingHistory = await cfApi.rating(handle)
      dispatch({ type: 'LOADING', step: 'Loading submissions (may take a moment)…' })
      const submissions = await cfApi.submissions(handle)
      dispatch({ type: 'DATA', user, ratingHistory, submissions })
    } catch (e) {
      // Clean up error messages — no raw HTTP codes
      let msg = e.message || 'Something went wrong'
      if (msg.includes('400') || msg.includes('404') || msg.toLowerCase().includes('not found') || msg.toLowerCase().includes('handles')) {
        msg = `Handle "${handle}" not found. Please check the spelling and try again.`
      } else if (msg.includes('503') || msg.includes('502')) {
        msg = 'Codeforces API is temporarily unavailable. Please try again in a moment.'
      } else if (msg.includes('Network') || msg.includes('fetch')) {
        msg = 'Network error. Check your internet connection and try again.'
      } else if (msg.includes('429') || msg.toLowerCase().includes('rate')) {
        msg = 'Too many requests. Please wait 30 seconds and try again.'
      }
      dispatch({ type: 'ERROR', msg })
    }
  }, [])

  const loadProblems = useCallback(async () => {
    if (state.allProblems.length) return
    try { const p = await cfApi.problems(); dispatch({ type: 'PROBLEMS', problems: p }) } catch {}
  }, [state.allProblems.length])

  const addCompare = useCallback(async (handle) => {
    try {
      const user = await cfApi.user(handle)
      const history = await cfApi.rating(handle)
      dispatch({ type: 'COMPARE_ADD', handle, user, history })
    } catch {}
  }, [])

  const removeCompare = useCallback((handle) => dispatch({ type: 'COMPARE_REMOVE', handle }), [])

  const setSection = useCallback((section) => dispatch({ type: 'SECTION', section }), [])

  const toggleTheme = useCallback(() => {
    const next = state.theme === 'dark' ? 'light' : 'dark'
    dispatch({ type: 'THEME', theme: next })
    document.documentElement.classList.toggle('dark', next === 'dark')
  }, [state.theme])

  const reset = useCallback(() => {
    sessionStorage.removeItem('cf_app_state')
    dispatch({ type: 'RESET' })
  }, [])

  const addCoachMsg = useCallback((msg) => dispatch({ type: 'COACH_MSG', msg }), [])
  const setCoachLoading = useCallback((val) => dispatch({ type: 'COACH_LOADING', val }), [])

  return (
    <Ctx.Provider value={{ state, loadProfile, loadProblems, addCompare, removeCompare, setSection, toggleTheme, reset, addCoachMsg, setCoachLoading }}>
      {children}
    </Ctx.Provider>
  )
}

export function useApp() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp outside AppProvider')
  return ctx
}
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
    case 'DATA': {
      const tagStats = computeTagStats(action.submissions)
      const contestStats = computeContestAnalytics(action.ratingHistory)
      const subStats = computeSubmissions(action.submissions)
      const activity = computeActivity(action.submissions)
      const streak = computeStreak(activity)
      const badges = computeBadges(action.submissions, action.ratingHistory, subStats, streak)
      return { ...state, loading: false, error: null, user: action.user, handle: action.user.handle,
        ratingHistory: action.ratingHistory, submissions: action.submissions,
        tagStats, contestStats, subStats, activity, streak, badges }
    }
    default: return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reduce, init)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark')
  }, [state.theme])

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
      dispatch({ type: 'ERROR', msg: e.message })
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
  const reset = useCallback(() => dispatch({ type: 'RESET' }), [])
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

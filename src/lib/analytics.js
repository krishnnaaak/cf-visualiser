// ── Codeforces API ────────────────────────────────────────────────────────────
const CF_BASE = 'https://codeforces.com/api'
const CACHE_TTL = 60 * 60 * 1000

function cacheGet(key) {
  try {
    const raw = localStorage.getItem('cf_' + key)
    if (!raw) return null
    const { data, ts } = JSON.parse(raw)
    if (Date.now() - ts > CACHE_TTL) { localStorage.removeItem('cf_' + key); return null }
    return data
  } catch { return null }
}
function cacheSet(key, data) {
  try { localStorage.setItem('cf_' + key, JSON.stringify({ data, ts: Date.now() })) } catch {}
}

async function cfFetch(endpoint, params = {}) {
  const qs = new URLSearchParams(params).toString()
  const cKey = endpoint + '_' + qs
  const cached = cacheGet(cKey)
  if (cached) return cached
  const res = await fetch(`${CF_BASE}/${endpoint}${qs ? '?' + qs : ''}`)
  if (!res.ok) throw new Error('Network error: ' + res.status)
  const json = await res.json()
  if (json.status !== 'OK') throw new Error(json.comment || 'Codeforces API error')
  cacheSet(cKey, json.result)
  return json.result
}

export const cfApi = {
  user:        (handle) => cfFetch('user.info', { handles: handle }).then(r => r[0]),
  rating:      (handle) => cfFetch('user.rating', { handle }),
  submissions: (handle) => cfFetch('user.status', { handle, from: '1', count: '10000' }),
  problems:    ()       => cfFetch('problemset.problems').then(r => r.problems),
  clearCache:  ()       => Object.keys(localStorage).filter(k => k.startsWith('cf_')).forEach(k => localStorage.removeItem(k)),
}

// ── Rank utilities ────────────────────────────────────────────────────────────
export const RANK_THRESHOLDS = [
  { name: 'Newbie',               min: 0,    color: '#808080' },
  { name: 'Pupil',                min: 1200, color: '#008000' },
  { name: 'Specialist',           min: 1400, color: '#03a89e' },
  { name: 'Expert',               min: 1600, color: '#4444ff' },
  { name: 'Candidate Master',     min: 1900, color: '#aa00aa' },
  { name: 'Master',               min: 2100, color: '#ff8c00' },
  { name: 'International Master', min: 2300, color: '#ff8c00' },
  { name: 'Grandmaster',          min: 2400, color: '#ff0000' },
  { name: 'International Grandmaster', min: 2600, color: '#ff0000' },
  { name: 'Legendary Grandmaster',min: 3000, color: '#ff0000' },
]

export function getRankColor(rating) {
  return [...RANK_THRESHOLDS].reverse().find(r => rating >= r.min)?.color ?? '#808080'
}
export function getRankName(rating) {
  return [...RANK_THRESHOLDS].reverse().find(r => rating >= r.min)?.name ?? 'Newbie'
}
export function getRankClass(rank = '') {
  const r = rank.toLowerCase().replace(/\s+/g, '-')
  if (r.includes('grandmaster')) return 'rank-grandmaster'
  if (r.includes('master')) return 'rank-master'
  if (r.includes('candidate')) return 'rank-candidate-master'
  if (r.includes('expert')) return 'rank-expert'
  if (r.includes('specialist')) return 'rank-specialist'
  if (r.includes('pupil')) return 'rank-pupil'
  return 'rank-newbie'
}

// ── Analytics ─────────────────────────────────────────────────────────────────
export function computeSubmissions(subs) {
  const verdicts = {}
  const langs = {}
  const hourly = new Array(24).fill(0)
  const problems = {}

  subs.forEach(s => {
    const v = s.verdict ?? 'OTHER'
    verdicts[v] = (verdicts[v] ?? 0) + 1
    langs[s.programmingLanguage] = (langs[s.programmingLanguage] ?? 0) + 1
    hourly[new Date(s.creationTimeSeconds * 1000).getHours()]++
    const key = `${s.problem.contestId ?? 0}_${s.problem.index}`
    if (!problems[key]) problems[key] = { p: s.problem, solved: false, attempts: 0, waCount: 0 }
    problems[key].attempts++
    if (v === 'OK' && !problems[key].solved) problems[key].solved = true
    else if (v === 'WRONG_ANSWER' && !problems[key].solved) problems[key].waCount++
  })

  const solved = Object.values(problems).filter(p => p.solved)
  const graveyard = Object.values(problems).filter(p => !p.solved)
    .sort((a, b) => b.attempts - a.attempts).slice(0, 5)
    .map(p => ({ problem: p.p, attempts: p.attempts }))

  return {
    total: subs.length,
    accepted: verdicts['OK'] ?? 0,
    wrongAnswer: verdicts['WRONG_ANSWER'] ?? 0,
    tle: verdicts['TIME_LIMIT_EXCEEDED'] ?? 0,
    mle: verdicts['MEMORY_LIMIT_EXCEEDED'] ?? 0,
    re: verdicts['RUNTIME_ERROR'] ?? 0,
    ce: verdicts['COMPILATION_ERROR'] ?? 0,
    accuracy: subs.length ? Math.round(((verdicts['OK'] ?? 0) / subs.length) * 100) : 0,
    uniqueSolved: solved.length,
    uniqueAttempted: Object.keys(problems).length,
    cleanSolverPct: solved.length ? Math.round(solved.filter(p => p.waCount === 0).length / solved.length * 100) : 0,
    avgWABeforeAC: solved.length ? +(solved.reduce((a, p) => a + p.waCount, 0) / solved.length).toFixed(1) : 0,
    langs,
    hourly,
    graveyard,
  }
}

export function computeTagStats(subs) {
  const map = {}
  subs.forEach(s => {
    const key = `${s.problem.contestId ?? 0}_${s.problem.index}`
    s.problem.tags.forEach(tag => {
      if (!map[tag]) map[tag] = { solved: new Set(), attempted: new Set(), ratings: [] }
      map[tag].attempted.add(key)
      if (s.verdict === 'OK') { map[tag].solved.add(key); if (s.problem.rating) map[tag].ratings.push(s.problem.rating) }
    })
  })
  return Object.entries(map).map(([tag, d]) => {
    const solved = d.solved.size, attempted = d.attempted.size
    const avgDiff = d.ratings.length ? Math.round(d.ratings.reduce((a, b) => a + b, 0) / d.ratings.length) : 0
    const score = Math.min(100, Math.round(solved * 8 + avgDiff / 40))
    const level = score < 20 ? 'Beginner' : score < 40 ? 'Developing' : score < 60 ? 'Proficient' : score < 80 ? 'Expert' : 'Master'
    return { tag, solved, attempted, avgDiff, score, level }
  }).sort((a, b) => b.solved - a.solved)
}

export function computeContestAnalytics(history) {
  if (!history.length) return null
  const deltas = history.map(c => c.newRating - c.oldRating)
  const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length
  const stdDev = Math.round(Math.sqrt(deltas.reduce((a, d) => a + (d - avg) ** 2, 0) / deltas.length))
  let lPos = 0, lNeg = 0, cPos = 0, cNeg = 0
  deltas.forEach(d => { if (d > 0) { cPos++; cNeg = 0; lPos = Math.max(lPos, cPos) } else { cNeg++; cPos = 0; lNeg = Math.max(lNeg, cNeg) } })
  const recent = deltas.slice(-5).reduce((a, b) => a + b, 0) / Math.min(5, deltas.length)
  return {
    total: history.length,
    positive: deltas.filter(d => d > 0).length,
    negative: deltas.filter(d => d < 0).length,
    bestRank: Math.min(...history.map(c => c.rank)),
    worstRank: Math.max(...history.map(c => c.rank)),
    avgDelta: Math.round(avg),
    stdDev,
    trend: recent > 10 ? 'improving' : recent < -10 ? 'declining' : 'stable',
    longestWinStreak: lPos,
    longestLoseStreak: lNeg,
    positiveDeltaRate: Math.round(deltas.filter(d => d > 0).length / deltas.length * 100),
  }
}

export function computeActivity(subs) {
  const map = {}
  subs.forEach(s => {
    const d = new Date(s.creationTimeSeconds * 1000)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    map[key] = (map[key] ?? 0) + 1
  })
  // Build last 365 days
  const result = []
  for (let i = 364; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    result.push({ date: key, count: map[key] ?? 0 })
  }
  return result
}

export function computeStreak(activity) {
  const sorted = [...activity].sort((a, b) => a.date.localeCompare(b.date))
  let longest = 0, streak = 0, current = 0
  sorted.forEach(d => { if (d.count > 0) { streak++; longest = Math.max(longest, streak) } else streak = 0 })
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].count > 0) current++; else break
  }
  return { current, longest }
}

export function linearRegression(history, last = 10) {
  const s = history.slice(-last)
  if (s.length < 2) return { slope: 0, base: s[0]?.newRating ?? 0 }
  const n = s.length
  const xm = (n - 1) / 2, ym = s.reduce((a, c) => a + c.newRating, 0) / n
  const num = s.reduce((a, c, i) => a + (i - xm) * (c.newRating - ym), 0)
  const den = s.reduce((a, _, i) => a + (i - xm) ** 2, 0)
  return { slope: +(num / den).toFixed(1), base: Math.round(ym) }
}

export function recommendProblems(allProblems, subs, userRating, tagStats, count = 12) {
  const solved = new Set(subs.filter(s => s.verdict === 'OK').map(s => `${s.problem.contestId ?? 0}_${s.problem.index}`))
  const weak = tagStats.filter(t => t.level === 'Beginner' || t.level === 'Developing').map(t => t.tag)
  const strong = tagStats.filter(t => t.level === 'Expert' || t.level === 'Master').map(t => t.tag)
  const [lo, hi] = [userRating + 100, userRating + 250]

  return allProblems
    .filter(p => p.rating && !solved.has(`${p.contestId ?? 0}_${p.index}`))
    .map(p => {
      let score = 0
      if (p.tags.some(t => weak.includes(t))) score += 3
      if (p.rating >= lo && p.rating <= hi) score += 2
      if (p.tags.some(t => strong.includes(t))) score -= 1
      const reason = p.tags.some(t => weak.includes(t)) && p.rating >= lo && p.rating <= hi
        ? 'Weak area + growth zone — highest priority'
        : p.tags.some(t => weak.includes(t)) ? 'Targets your weakest topics'
        : p.rating >= lo && p.rating <= hi ? 'Optimal growth zone difficulty'
        : 'Good practice for your level'
      return { ...p, score, reason }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
}

export function computeBadges(subs, history, subAnalytics, streak) {
  const tagCounts = {}
  subs.filter(s => s.verdict === 'OK').forEach(s => s.problem.tags.forEach(t => { tagCounts[t] = (tagCounts[t] ?? 0) + 1 }))
  const deltas = history.map(c => c.newRating - c.oldRating)
  let consec = 0, comeback = false
  deltas.forEach(d => { if (d < 0) consec++; else { if (consec >= 3) comeback = true; consec = 0 } })

  return [
    { id: 'century',   name: 'Century Club',    icon: '💯', desc: '100 problems solved',       xp: 100, earned: subAnalytics.uniqueSolved >= 100 },
    { id: 'polyglot',  name: 'Polyglot',         icon: '🌐', desc: 'Submit in 3+ languages',    xp: 50,  earned: Object.keys(subAnalytics.langs).length >= 3 },
    { id: 'warrior',   name: 'Contest Warrior',  icon: '⚔️', desc: '10 contests entered',       xp: 75,  earned: history.length >= 10 },
    { id: 'comeback',  name: 'Comeback Kid',     icon: '🔥', desc: 'Gain after 3 straight losses', xp: 100, earned: comeback },
    { id: 'grinder',   name: 'Grinder',          icon: '💪', desc: '7-day streak',               xp: 60,  earned: streak.longest >= 7 },
    { id: 'marathon',  name: 'Marathon',         icon: '🏃', desc: '30-day streak',              xp: 150, earned: streak.longest >= 30 },
    { id: 'clean',     name: 'Clean Coder',      icon: '✨', desc: '70%+ first-try rate',        xp: 80,  earned: subAnalytics.cleanSolverPct >= 70 },
    { id: 'master',    name: 'Topic Master',     icon: '🎯', desc: '50+ solves in one tag',      xp: 120, earned: Object.values(tagCounts).some(c => c >= 50) },
    { id: 'rankup',    name: 'Rank Up',          icon: '📈', desc: 'Achieved a rank upgrade',    xp: 200, earned: history.length > 0 },
    { id: 'thousand',  name: 'The Thousand',     icon: '🏆', desc: '1000 problems solved',       xp: 500, earned: subAnalytics.uniqueSolved >= 1000 },
  ]
}

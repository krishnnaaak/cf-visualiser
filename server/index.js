import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import rateLimit from 'express-rate-limit'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

// Allow the frontend (running on a different port/domain) to call this API
app.use(cors())
app.use(express.json({ limit: '1mb' }))

// Simple health check - useful for Docker healthchecks and uptime pings
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Rate limit the AI endpoint specifically - it's the expensive/abusable one.
// Same idea you already used in TourForge for the AI generation endpoints.
const coachLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15,             // 15 requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a moment before trying again.' },
})

app.post('/api/coach', coachLimiter, async (req, res) => {
  const { systemPrompt, messages } = req.body

  if (!systemPrompt || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'systemPrompt and messages are required' })
  }

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'GROQ_API_KEY not configured on server' })
  }

  try {
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        max_tokens: 600,
        temperature: 0.7,
      }),
    })

    const data = await groqRes.json()
    const reply = data.choices?.[0]?.message?.content

    if (!reply) {
      return res.status(502).json({ error: data.error?.message || 'No response from Groq' })
    }

    res.json({ reply })
  } catch (err) {
    console.error('Groq proxy error:', err)
    res.status(500).json({ error: 'Failed to reach AI provider' })
  }
})

app.listen(PORT, () => {
  console.log(`CF Visualizer backend listening on port ${PORT}`)
})
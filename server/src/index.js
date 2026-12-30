import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDB } from './db.js'
import { authRouter } from './routes/auth.js'
import { collectionsRouter } from './routes/collections.js'

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || true, credentials: true }))
app.use(express.json({ limit: '5mb' }))

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'dhanvira-api' }))
app.use('/api/auth', authRouter)
app.use('/api/data', collectionsRouter)

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Dhanvira API listening on http://localhost:${PORT}`))
  })
  .catch((e) => {
    console.error('Failed to connect to MongoDB:', e.message)
    process.exit(1)
  })

import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { User } from '../models/User.js'
import { signAccessToken, signRefreshToken, hashToken } from '../utils/tokens.js'
import { authRequired } from '../utils/tokens.js'

export const authRouter = Router()

async function issueTokens(user, res) {
  const accessToken = signAccessToken(user)
  const refreshToken = signRefreshToken(user)
  user.refreshTokenHash = await hashToken(refreshToken)
  user.refreshTokenExpires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  await user.save()
  return { accessToken, refreshToken, user: user.toPublic() }
}

const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)

// POST /auth/register
async function register(req, res) {
  try {
    const { name, email, password } = req.body || {}
    if (!name?.trim()) return res.status(400).json({ error: 'Name is required' })
    if (!emailOk(email || '')) return res.status(400).json({ error: 'Valid email is required' })
    if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' })
    const exists = await User.findOne({ email: email.toLowerCase() })
    if (exists) return res.status(409).json({ error: 'Email already registered' })
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(password, 10),
    })
    const tokens = await issueTokens(user, res)
    res.status(201).json(tokens)
  } catch (e) {
    res.status(500).json({ error: 'Registration failed' })
  }
}
authRouter.post('/register', register)

// POST /auth/login
async function login(req, res) {
  try {
    const { email, password } = req.body || {}
    const user = await User.findOne({ email: (email || '').toLowerCase() })
    if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }
    const tokens = await issueTokens(user, res)
    res.json(tokens)
  } catch (e) {
    res.status(500).json({ error: 'Login failed' })
  }
}
authRouter.post('/login', login)

// POST /auth/refresh — rotate refresh token
async function refresh(req, res) {
  try {
    const { refreshToken } = req.body || {}
    if (!refreshToken) return res.status(400).json({ error: 'Refresh token required' })
    const { verify } = await import('jsonwebtoken')
    const payload = verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret')
    if (payload.typ !== 'refresh') return res.status(401).json({ error: 'Invalid token type' })
    const user = await User.findById(payload.sub)
    if (!user) return res.status(401).json({ error: 'User not found' })
    const hash = await hashToken(refreshToken)
    if (user.refreshTokenHash !== hash || (user.refreshTokenExpires && user.refreshTokenExpires < new Date())) {
      user.refreshTokenHash = null
      await user.save()
      return res.status(401).json({ error: 'Refresh token expired or revoked' })
    }
    const tokens = await issueTokens(user, res)
    res.json(tokens)
  } catch {
    res.status(401).json({ error: 'Invalid refresh token' })
  }
}
authRouter.post('/refresh', refresh)

// POST /auth/logout
async function logout(req, res) {
  try {
    const user = await User.findById(req.userId)
    if (user) {
      user.refreshTokenHash = null
      await user.save()
    }
    res.json({ ok: true })
  } catch {
    res.json({ ok: true })
  }
}
authRouter.post('/logout', authRequired, logout)

// GET /auth/me
async function me(req, res) {
  const user = await User.findById(req.userId)
  if (!user) return res.status(401).json({ error: 'User not found' })
  res.json({ user: user.toPublic() })
}
authRouter.get('/me', authRequired, me)

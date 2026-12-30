import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'

const accessSecret = () => process.env.JWT_ACCESS_SECRET || 'dev-access-secret'
const refreshSecret = () => process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret'

export function signAccessToken(user) {
  return jwt.sign({ sub: user._id, role: user.role }, accessSecret(), {
    expiresIn: process.env.JWT_ACCESS_TTL || '15m',
  })
}

export function signRefreshToken(user) {
  return jwt.sign({ sub: user._id, typ: 'refresh' }, refreshSecret(), {
    expiresIn: process.env.JWT_REFRESH_TTL || '30d',
  })
}

export async function hashToken(token) {
  const { createHash } = await import('crypto')
  return createHash('sha256').update(token).digest('hex')
}

export function authRequired(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Missing token' })
  try {
    const payload = jwt.verify(token, accessSecret())
    req.userId = payload.sub
    req.userRole = payload.role
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

export async function requireUser(req, res, next) {
  try {
    const user = await User.findById(req.userId)
    if (!user) return res.status(401).json({ error: 'User not found' })
    req.user = user
    next()
  } catch (e) {
    res.status(500).json({ error: 'Auth error' })
  }
}

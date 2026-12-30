// Secure Vault crypto — AES-256-GCM with a PBKDF2-derived key from the master PIN.
// Only ciphertext is persisted (localStorage). The derived key lives in memory
// for the browser session only — a refresh locks the vault again.

const LS_KEY = 'dhanvira-vault-v1'
const PBKDF2_ITERATIONS = 250_000
const te = new TextEncoder()

// session-scoped unlocked key (never persisted)
let sessionKey = null

const toB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)))
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

async function deriveKey(pin, salt) {
  const base = await crypto.subtle.importKey('raw', te.encode(pin), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

async function encryptJson(key, payload) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    te.encode(JSON.stringify(payload))
  )
  return { iv: toB64(iv), data: toB64(ct) }
}

async function decryptJson(key, blob) {
  const pt = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromB64(blob.iv) },
    key,
    fromB64(blob.data)
  )
  return JSON.parse(new TextDecoder().decode(pt))
}

function readRaw() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeRaw(blob) {
  localStorage.setItem(LS_KEY, JSON.stringify(blob))
}

export function vaultExists() {
  return !!readRaw()
}

export function isUnlocked() {
  return !!sessionKey
}

export function lockVault() {
  sessionKey = null
}

export async function setupVault(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await deriveKey(pin, salt)
  const sealed = await encryptJson(key, [])
  writeRaw({ salt: toB64(salt), iv: sealed.iv, data: sealed.data })
  sessionKey = key
  return key
}

// Resolves to the secrets array; throws on wrong PIN / tampered data.
export async function unlockVault(pin) {
  const raw = readRaw()
  if (!raw) throw new Error('Vault not set up')
  const key = await deriveKey(pin, fromB64(raw.salt))
  const secrets = await decryptJson(key, raw) // throws if PIN is wrong
  sessionKey = key
  return secrets
}

// Decrypt with the current session key (no PIN needed while unlocked).
export async function readSecrets() {
  if (!sessionKey) throw new Error('Vault is locked')
  const raw = readRaw()
  if (!raw) return []
  return decryptJson(sessionKey, raw)
}

export async function saveSecrets(secrets) {
  if (!sessionKey) throw new Error('Vault is locked')
  const sealed = await encryptJson(sessionKey, secrets)
  const raw = readRaw()
  writeRaw({ salt: raw.salt, iv: sealed.iv, data: sealed.data })
}

// Re-encrypt everything under a new PIN (caller supplies current plaintext secrets).
export async function changeVaultPin(newPin, secrets) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await deriveKey(newPin, salt)
  const sealed = await encryptJson(key, secrets)
  writeRaw({ salt: toB64(salt), iv: sealed.iv, data: sealed.data })
  sessionKey = key
}

export function resetVault() {
  localStorage.removeItem(LS_KEY)
  sessionKey = null
}

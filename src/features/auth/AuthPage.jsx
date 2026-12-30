import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ScrollText, Eye, EyeOff } from 'lucide-react'
import { useStore } from '../../context/AppContext'

export function AuthPage() {
  const { login, register, apiEnabled } = useStore()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login') // login | register
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'login') await login(email, password)
      else await register(name, email, password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  if (!apiEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
        <div className="card p-8 max-w-sm w-full text-center">
          <p className="font-display text-xl font-semibold">Backend not configured</p>
          <p className="text-sm text-[var(--text-soft)] mt-2">
            Set <code>VITE_API_URL</code> in a <code>.env</code> file and run the API server to enable sign-in.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-sm fade-up">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl gold-hairline flex items-center justify-center mx-auto mb-3" style={{ background: 'rgba(197,161,91,0.12)' }}>
            <ScrollText size={22} className="text-[var(--color-gold)]" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[var(--text)]">DHANVIRA</h1>
          <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-faint)] mt-1">The Art of Managing Wealth</p>
        </div>

        <div className="card p-6">
          <div className="grid grid-cols-2 gap-1 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl p-1 mb-5">
            {['login', 'register'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setError('') }}
                className={`py-2 text-xs font-semibold rounded-lg capitalize transition-colors ${mode === m ? 'bg-[var(--color-heritage)] text-[#f0ead8]' : 'text-[var(--text-soft)]'}`}
              >
                {m === 'login' ? 'Sign in' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-3">
            {mode === 'register' && (
              <div>
                <label className="label">Full name</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ashikur Rahman" required />
              </div>
            )}
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  className="input pr-10"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  minLength={mode === 'register' ? 6 : 1}
                  required
                />
                <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 btn btn-ghost btn-icon btn-sm" onClick={() => setShowPw((s) => !s)} aria-label="Toggle password visibility">
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            {error && <p className="error-text">{error}</p>}
            <button className="btn btn-primary w-full" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-[0.7rem] text-[var(--text-faint)] mt-4">
          Your data syncs to your Dhanvira account across devices.
        </p>
      </div>
    </div>
  )
}

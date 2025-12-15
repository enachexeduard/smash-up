import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'

const AuthPage = () => {
  const { signIn, signUp } = useAuth()
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const defaultMode = params.get('mode') === 'signup' ? 'signup' : 'signin'
  const [mode, setMode] = useState(defaultMode)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const getFriendlyErrorKey = (err) => {
    const invalidCodes = [
      'auth/invalid-credential',
      'auth/wrong-password',
      'auth/user-not-found',
      'auth/invalid-email',
    ]
    const message = err?.message?.toLowerCase?.() || ''
    const isInvalid =
      invalidCodes.includes(err?.code) || message.includes('email sau parol') || message.includes('invalid credential')

    if (mode === 'signin' && isInvalid) {
      return 'authInvalidCredentials'
    }

    return 'errorGeneric'
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'signin') {
        await signIn(form.email, form.password)
      } else {
        await signUp(form.email, form.password, form.name)
      }
      navigate('/dashboard')
    } catch (err) {
      setError(getFriendlyErrorKey(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-emerald-50 px-4">
      <div className="absolute left-0 right-0 top-4 flex items-center justify-between px-6">
        <Link to="/" className="text-xl font-extrabold text-emerald-700">
          SmashUp
        </Link>
        <LanguageToggle />
      </div>
      <div className="w-full max-w-md rounded-3xl bg-white/90 p-8 shadow-card ring-1 ring-slate-100">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-extrabold text-emerald-700">{t('authTitle')}</h1>
          <p className="text-sm text-slate-500">{t('authSubtitle')}</p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1 text-sm font-semibold text-slate-500">
          <button
            type="button"
            className={`rounded-xl py-2 transition ${mode === 'signin' ? 'bg-white text-emerald-700 shadow-sm' : ''}`}
            onClick={() => {
              setMode('signin')
              setError('')
            }}
          >
            {t('authTabSignIn')}
          </button>
          <button
            type="button"
            className={`rounded-xl py-2 transition ${mode === 'signup' ? 'bg-white text-emerald-700 shadow-sm' : ''}`}
            onClick={() => {
              setMode('signup')
              setError('')
            }}
          >
            {t('authTabSignUp')}
          </button>
        </div>

        <form className="space-y-4" onSubmit={onSubmit}>
          {mode === 'signup' && (
            <div>
              <label className="text-sm font-semibold text-slate-700">{t('authFullName')}</label>
              <input
                className="input-field mt-1"
                placeholder={language === 'en' ? 'John Doe' : 'Ion Popescu'}
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
          )}
          <div>
            <label className="text-sm font-semibold text-slate-700">{t('authEmail')}</label>
            <input
              type="email"
              className="input-field mt-1"
              placeholder="your@email.com"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700">{t('authPassword')}</label>
            <input
              type="password"
              className="input-field mt-1"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              minLength={6}
              required
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-100">
              {t(error)}
            </div>
          )}

          <button type="submit" className="primary-btn w-full py-3" disabled={loading}>
            {loading ? t('authLoading') : mode === 'signin' ? t('authTabSignIn') : t('authCreateAccount')}
          </button>
        </form>
      </div>
    </div>
  )
}

export default AuthPage

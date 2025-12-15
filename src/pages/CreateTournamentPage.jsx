import { useEffect, useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTournaments } from '../context/TournamentContext'
import { useLanguage } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'

const pointOptions = [16, 21, 24, 31, 32]
const courtOptions = [1, 2, 3, 4]

const CreateTournamentPage = () => {
  const navigate = useNavigate()
  const { addTournament } = useTournaments()
  const { t, language } = useLanguage()
  const [name, setName] = useState('Summer Championship')
  const [format, setFormat] = useState('mexicano')
  const [courts, setCourts] = useState(2)
  const [targetPoints, setTargetPoints] = useState(16)
  const [players, setPlayers] = useState(['', '', '', ''])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const minPlayers = format === 'mexicano' ? 8 : 4

  const playerValidation = useMemo(() => {
    const filled = players.filter((p) => p.trim()).length
    const minMessage = format === 'mexicano' ? t('createWarningMexicanoMin') : t('createWarningMin')
    if (filled < minPlayers) {
      return { message: minMessage, severity: 'error' }
    }
    if (filled % 2 !== 0) {
      return { message: t('createWarningEven'), severity: 'error' }
    }
    return { message: minMessage, severity: 'warn' }
  }, [players, minPlayers, format, t])

  useEffect(() => {
    if (format === 'mexicano' && courts < 2) {
      setCourts(2)
    }
  }, [format, courts])

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const sanitized = players.map((p) => p.trim()).filter(Boolean)
    if (playerValidation.severity === 'error') return
    if (format === 'mexicano' && courts < 2) {
      setError(t('createWarningMexicanoCourts'))
      return
    }
    if (sanitized.length > 24) {
      setError('Maxim 24 de jucători pentru a menține rotația echilibrată.')
      return
    }

    try {
      setLoading(true)
      const tournament = await addTournament({
        name: name.trim(),
        format,
        players: sanitized,
        courts,
        targetPoints,
      })
      navigate(`/tournaments/${tournament.id}`)
    } catch (err) {
      setError(err.message || 'Nu am putut crea turneul')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50">
      <header className="mx-auto flex max-w-4xl items-center justify-between px-6 py-6">
        <Link to="/dashboard" className="text-2xl font-extrabold text-emerald-700">
          SmashUp
        </Link>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <Link to="/dashboard" className="secondary-btn">
            {t('detailBack')}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 pb-14">
        <div className="rounded-3xl bg-white/90 p-8 shadow-card ring-1 ring-slate-100">
          <div className="mb-6">
            <h1 className="text-3xl font-black text-slate-900">{t('createTitle')}</h1>
            <p className="text-slate-600">{t('createSubtitle')}</p>
          </div>

          <form className="grid gap-5 md:grid-cols-2" onSubmit={onSubmit}>
            <div className="space-y-3 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">{t('createName')}</label>
              <input
                className="input-field"
                placeholder={language === 'en' ? 'SmashUp Open' : 'Turneu SmashUp'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700">{t('createType')}</label>
              <div className="space-y-2 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 transition hover:bg-white">
                  <input
                    type="radio"
                    name="format"
                    value="mexicano"
                    checked={format === 'mexicano'}
                    onChange={(e) => setFormat(e.target.value)}
                  />
                  <div>
                    <p className="font-semibold text-slate-900">{t('createMexicano')}</p>
                    <p className="text-sm text-slate-600">{t('createMexicanoDesc')}</p>
                  </div>
                </label>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl p-2 transition hover:bg-white">
                  <input
                    type="radio"
                    name="format"
                    value="americano"
                    checked={format === 'americano'}
                    onChange={(e) => setFormat(e.target.value)}
                  />
                  <div>
                    <p className="font-semibold text-slate-900">{t('createAmericano')}</p>
                    <p className="text-sm text-slate-600">{t('createAmericanoDesc')}</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700">{t('createCourts')}</label>
              <select
                className="input-field"
                value={courts}
                onChange={(e) => setCourts(Number(e.target.value))}
              >
                {courtOptions.map((c) => (
                  <option key={c} value={c}>
                    {language === 'en' ? `${c} court${c > 1 ? 's' : ''}` : `${c} teren${c > 1 ? 'uri' : ''}`}
                  </option>
                ))}
              </select>

              <label className="text-sm font-semibold text-slate-700">{t('createPoints')}</label>
              <select
                className="input-field"
                value={targetPoints}
                onChange={(e) => setTargetPoints(Number(e.target.value))}
              >
                {pointOptions.map((p) => (
                  <option key={p} value={p}>
                    {language === 'en' ? `First to ${p} points` : `Primul la ${p} puncte`}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-700">{t('createPlayers')}</p>
                  <p className="text-xs text-slate-500">{t('createPlayersHint')}</p>
                </div>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setPlayers((prev) => [...prev, ''])}
                >
                  + {t('createAddPlayer')}
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {players.map((player, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      className="input-field flex-1"
                      placeholder={language === 'en' ? `Player ${idx + 1}` : `Jucator ${idx + 1}`}
                      value={player}
                      onChange={(e) => {
                        const next = [...players]
                        next[idx] = e.target.value
                        setPlayers(next)
                      }}
                    />
                    {players.length > 4 && (
                      <button
                        type="button"
                        className="secondary-btn px-3"
                        onClick={() => setPlayers((prev) => prev.filter((_, pIdx) => pIdx !== idx))}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {playerValidation.message && (
              <div
                className={`md:col-span-2 rounded-xl px-4 py-3 text-sm ring-1 ${
                  (error && error === playerValidation.message) || playerValidation.severity === 'error'
                    ? 'bg-red-50 text-red-700 ring-red-100'
                    : 'bg-amber-50 text-amber-700 ring-amber-100'
                }`}
              >
                {playerValidation.message}
              </div>
            )}

            {error && error !== playerValidation.message && (
              <div className="md:col-span-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
                {error === 'Adaugă minim 4 jucători și asigură-te că numărul este par.'
                  ? `${t('createWarningMin')} ${t('createWarningEven')}`
                  : error === 'Maxim 24 de jucători pentru a menține rotația echilibrată.'
                    ? t('createWarningMax')
                    : error}
              </div>
            )}

            <div className="md:col-span-2">
              <button type="submit" className="primary-btn w-full py-3" disabled={loading}>
                {loading ? t('authLoading') : t('createSubmit')}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}

export default CreateTournamentPage

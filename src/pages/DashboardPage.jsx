import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { FaArrowRight, FaSignOutAlt, FaTrophy, FaTrash } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import { useTournaments } from '../context/TournamentContext'
import { useLanguage } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'

const formatLabel = {
  americano: 'Americano',
  mexicano: 'Mexicano',
}

const DashboardPage = () => {
  const { user, signOut } = useAuth()
  const { tournaments, loading, deleteTournament } = useTournaments()
  const navigate = useNavigate()
  const { t } = useLanguage()
  const [confirmId, setConfirmId] = useState(null)

  const handleOpen = (tournament) => {
    if (tournament.status === 'finished') {
      navigate(`/tournaments/${tournament.id}?view=leaderboard`)
    } else {
      navigate(`/tournaments/${tournament.id}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="text-2xl font-extrabold text-emerald-700">SmashUp</span>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-slate-600 md:inline">
            {user?.displayName || user?.email}
          </span>
          <LanguageToggle />
          <button type="button" className="secondary-btn" onClick={signOut}>
            <FaSignOutAlt className="mr-2" /> {t('navSignOut')}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-16">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-wide text-emerald-600">{t('navDashboard')}</p>
            <h1 className="text-3xl font-black text-slate-900">{t('dashboardHeading')}</h1>
            <p className="text-slate-600">{t('dashboardSub')}</p>
          </div>
          <Link to="/tournaments/new" className="primary-btn">
            + {t('dashboardNew')}
          </Link>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-card ring-1 ring-slate-100">
            {t('authLoading')}
          </div>
        ) : tournaments.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-card ring-1 ring-slate-100">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <FaTrophy size={28} />
            </div>
            <h3 className="text-xl font-semibold text-slate-900">{t('dashboardEmptyTitle')}</h3>
            <p className="mb-6 text-slate-600">{t('dashboardEmptyDesc')}</p>
            <Link to="/tournaments/new" className="primary-btn">
              {t('dashboardCreate')}
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {tournaments.map((tournament) => (
              <div
                key={tournament.id}
                className="group rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-100 transition hover:-translate-y-1"
                role="button"
                tabIndex={0}
                onClick={() => handleOpen(tournament)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleOpen(tournament)
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-emerald-600">
                      {formatLabel[tournament.format]}
                    </p>
                    <h3 className="text-xl font-bold text-slate-900">{tournament.name}</h3>
                    <div className="mt-2 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-slate-200">
                      <span
                        className={
                          tournament.status === 'finished'
                            ? 'text-red-600'
                            : 'text-emerald-700'
                        }
                      >
                        {tournament.status === 'finished' ? t('statusFinished') : t('statusOngoing')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="rounded-xl bg-red-50 p-2 text-red-600 ring-1 ring-red-100 transition hover:bg-red-100"
                      onClick={(e) => {
                        e.stopPropagation()
                        setConfirmId(tournament.id)
                      }}
                    >
                      <FaTrash />
                    </button>
                    <FaArrowRight className="text-slate-400 transition group-hover:text-emerald-600" />
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-slate-600">
                  <div>
                    <p className="text-xs uppercase text-slate-500">Players</p>
                    <p className="font-semibold text-slate-800">{tournament.players.length}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-slate-500">Rounds</p>
                    <p className="font-semibold text-slate-800">{tournament.rounds.length}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      {confirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200">
            <p className="text-lg font-semibold text-slate-900">{t('confirmDelete')}</p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setConfirmId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="primary-btn"
                onClick={() => {
                  deleteTournament(confirmId)
                  setConfirmId(null)
                }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardPage

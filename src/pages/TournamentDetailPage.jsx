import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTournaments } from '../context/TournamentContext'
import { useLanguage } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'
import { FaTrophy } from 'react-icons/fa'

const labelForFormat = {
  americano: 'Americano',
  mexicano: 'Mexicano',
}

const TournamentDetailPage = () => {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const {
    tournaments,
    saveScores,
    goToNextRound,
    finishTournament,
    buildLeaderboard,
    updatePlayersBeforeStart,
  } = useTournaments()
  const { t, language } = useLanguage()

  const tournament = tournaments.find((t) => t.id === id)
  const [tab, setTab] = useState(searchParams.get('view') === 'leaderboard' ? 'leaderboard' : 'matches')
  const [editableMatches, setEditableMatches] = useState([])
  const [statusMsg, setStatusMsg] = useState('')
  const [editPlayersOpen, setEditPlayersOpen] = useState(false)
  const [playerEdits, setPlayerEdits] = useState([])
  const [editError, setEditError] = useState('')
  const isFinished = tournament?.status === 'finished'

  useEffect(() => {
    if (!tournament) return
    const currentRound = tournament.rounds[tournament.rounds.length - 1]
    setEditableMatches(currentRound?.matches || [])
    setPlayerEdits(tournament.players.map((p) => p.name))
    if (tournament.status === 'finished') {
      setTab('leaderboard')
    }
  }, [tournament])

  const leaderboard = useMemo(() => {
    if (!tournament) return []
    return buildLeaderboard(tournament.players, tournament.rounds)
  }, [tournament, buildLeaderboard])
  const champion = isFinished && leaderboard.length ? leaderboard[0] : null
  const leaderboardList = champion ? leaderboard.slice(1) : leaderboard

  if (!tournament) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-700">
        <div className="rounded-2xl bg-white p-8 shadow-card ring-1 ring-slate-100">
          Turneul nu a fost găsit.
          <button type="button" className="primary-btn ml-4" onClick={() => navigate('/dashboard')}>
            Înapoi
          </button>
        </div>
      </div>
    )
  }

  const currentRound = tournament.rounds[tournament.rounds.length - 1]

  const playerName = (id) => tournament.players.find((p) => p.id === id)?.name || 'Player'

  const handleScoreChange = (matchId, teamKey, value) => {
    const parsed = Math.max(0, Math.min(Number.isNaN(Number(value)) ? 0 : Number(value), tournament.targetPoints))
    const updated = editableMatches.map((match) => {
      if (match.id !== matchId) return match
      if (teamKey === 'team1') {
        return { ...match, score1: parsed, score2: Math.max(0, tournament.targetPoints - parsed) }
      }
      return { ...match, score2: parsed, score1: Math.max(0, tournament.targetPoints - parsed) }
    })
    setEditableMatches(updated)
  }

  const allScored = editableMatches.every(
    (m) => m.score1 !== null && m.score2 !== null && m.score1 >= 0 && m.score2 >= 0,
  )

  const handleNextRound = async () => {
    if (isFinished) return
    if (!allScored) {
    setStatusMsg('Completează scorurile pentru toate meciurile')
    return
  }
    await goToNextRound(tournament.id, editableMatches)
    setStatusMsg('')
  }

  const handleFinish = async () => {
    if (isFinished) return
    await saveScores(tournament.id, currentRound.index, editableMatches)
    await finishTournament(tournament.id)
    setStatusMsg('')
    setTab('leaderboard')
  }

  const canEditPlayers =
    !isFinished &&
    tournament.rounds.length === 1 &&
    tournament.rounds[0].matches.every((m) => m.score1 === null && m.score2 === null)

  const handleSavePlayers = async () => {
    setEditError('')
    try {
      await updatePlayersBeforeStart(tournament.id, playerEdits)
      setEditPlayersOpen(false)
    } catch (err) {
      setEditError(err.message || t('errorGeneric'))
    }
  }

  const handleAddPlayer = () => setPlayerEdits((prev) => [...prev, ''])


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <Link to="/dashboard" className="text-sm font-semibold text-slate-700 hover:text-emerald-700">
          ← {t('detailBack')}
        </Link>
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
            {labelForFormat[tournament.format]}
          </div>
          <div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
            {t('detailRound')} {currentRound.index}
          </div>
          <div
            className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
              tournament.status === 'finished'
                ? 'bg-slate-100 text-slate-700 ring-slate-200'
                : 'bg-emerald-50 text-emerald-700 ring-emerald-100'
            }`}
          >
            {tournament.status === 'finished' ? t('detailFinished') : t('detailStatusActive')}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-16">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-900">{tournament.name}</h1>
            <p className="text-slate-600">
            {labelForFormat[tournament.format]} • {t('detailRound')} {currentRound.index} • {tournament.status === 'finished' ? t('detailFinished') : t('detailStatusActive')}
            </p>
          </div>
          {canEditPlayers && (
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setEditPlayersOpen((prev) => !prev)}
            >
              {t('editPlayers')}
            </button>
          )}
        </div>

        <div className="mb-4 flex gap-2">
          <button
            type="button"
            disabled={isFinished}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'matches' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'
            } ${isFinished ? 'cursor-not-allowed opacity-60' : ''}`}
            onClick={() => {
              if (!isFinished) setTab('matches')
            }}
          >
            {t('detailMatchesTab')}
          </button>
          <button
            type="button"
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'leaderboard' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'
            }`}
            onClick={() => setTab('leaderboard')}
          >
            {t('detailLeaderboardTab')}
          </button>
        </div>

        {tab === 'matches' ? (
          <div className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-slate-100">
            <h3 className="text-xl font-bold text-slate-900">
              {t('detailRound')} {currentRound.index} {t('detailMatchesTab')}
            </h3>
            {editPlayersOpen && (
              <div className="mt-4 space-y-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
                <p className="text-sm font-semibold text-slate-800">{t('editPlayers')}</p>
                <div className="grid gap-2 md:grid-cols-2">
                  {playerEdits.map((name, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        className="input-field flex-1"
                        value={name}
                        placeholder={language === 'en' ? 'Player name' : 'Nume jucator'}
                        onChange={(e) => {
                          const next = [...playerEdits]
                          next[idx] = e.target.value
                          setPlayerEdits(next)
                        }}
                      />
                      {playerEdits.length > 4 && (
                        <button
                          type="button"
                          className="secondary-btn px-3"
                          onClick={() => setPlayerEdits((prev) => prev.filter((_, pIdx) => pIdx !== idx))}
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" className="secondary-btn" onClick={handleAddPlayer}>
                    + {t('createAddPlayer')}
                  </button>
                  <button type="button" className="primary-btn" onClick={handleSavePlayers}>
                    {t('savePlayers')}
                  </button>
                  {editError && (
                    <span className="text-sm text-red-600">{editError}</span>
                  )}
                </div>
              </div>
            )}
            <div className="mt-4 space-y-4">
              {editableMatches.map((match) => (
                <div
                  key={match.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 shadow-inner"
                >
                  <div className="grid items-center gap-4 md:grid-cols-5">
                    <div className="md:col-span-2 text-center">
                      <p className="text-sm font-semibold text-emerald-700">{t('detailTeam1')}</p>
                      {match.team1.map((pid) => (
                        <p key={pid} className="text-slate-800">
                          {playerName(pid)}
                        </p>
                      ))}
                    </div>

                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="number"
                        min={0}
                        max={tournament.targetPoints}
                        className="input-field w-20 text-center"
                        value={match.score1 ?? ''}
                        onChange={(e) => handleScoreChange(match.id, 'team1', e.target.value)}
                      />
                      <span className="text-slate-500">-</span>
                      <input
                        type="number"
                        min={0}
                        max={tournament.targetPoints}
                        className="input-field w-20 text-center"
                        value={match.score2 ?? ''}
                        onChange={(e) => handleScoreChange(match.id, 'team2', e.target.value)}
                      />
                    </div>

                    <div className="md:col-span-2 text-center">
                      <p className="text-sm font-semibold text-blue-700">{t('detailTeam2')}</p>
                      {match.team2.map((pid) => (
                        <p key={pid} className="text-slate-800">
                          {playerName(pid)}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-end">
            {statusMsg && (
              <div className="rounded-xl bg-emerald-50 px-4 py-2 text-sm text-emerald-700 ring-1 ring-emerald-100">
                {statusMsg}
              </div>
            )}
              <button
                type="button"
                className={`primary-btn md:w-auto ${isFinished ? 'cursor-not-allowed opacity-50' : ''}`}
                onClick={handleNextRound}
                disabled={isFinished}
              >
                {t('detailNextRound')}
              </button>
              <button
                type="button"
                className={`secondary-btn md:w-auto ${isFinished ? 'cursor-not-allowed opacity-50' : ''}`}
                onClick={handleFinish}
                disabled={isFinished}
              >
                {t('detailFinish')}
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-slate-100">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-xl font-bold text-slate-900">{t('detailLeaderboardTab')}</h3>
            </div>
            <div className="mt-4 space-y-4">
              {champion && (
                <div className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-emerald-50 px-5 py-5 shadow-card">
                  <div className="confetti pointer-events-none absolute inset-0" aria-hidden />
                  <div className="relative flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-3">
                      <FaTrophy className="text-amber-500 text-3xl drop-shadow-sm" />
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                          {t('detailChampion')}
                        </p>
                        <p className="text-3xl font-black text-slate-900">{champion.name}</p>
                        <p className="text-xs text-slate-600">
                          #{1} • {champion.points} {t('detailPointsShort')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right text-sm text-slate-700">
                      <p className="font-semibold text-lg">
                        {champion.points} {t('detailPointsShort')}
                      </p>
                      <p className="text-xs text-slate-500">
                        {champion.matches} {t('detailMatchesShort')}
                      </p>
                      <p className="text-xs text-emerald-700">
                        {t('detailWon')}: {champion.wins} • {t('detailTies')}: {champion.ties}
                      </p>
                      <p className="text-xs text-red-600">
                        {t('detailLost')}: {champion.losses}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {(leaderboardList.length === 0 && !champion) && (
                <div className="rounded-xl bg-slate-50 px-4 py-3 text-slate-600">
                  {t('detailNoResults')}
                </div>
              )}

              {leaderboardList.map((player, idx) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-slate-100"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-slate-700">#{champion ? idx + 2 : idx + 1}</span>
                    <span className="text-slate-800">{player.name}</span>
                  </div>
                  <div className="flex items-center gap-6 text-sm text-slate-700">
                    <div className="text-right">
                      <p className="font-semibold">
                        {player.points} {t('detailPointsShort')}
                      </p>
                      <p className="text-xs text-slate-500">
                        {player.matches} {t('detailMatchesShort')}
                      </p>
                    </div>
                    <div className="text-right text-xs">
                      <p className="text-emerald-700">
                        {t('detailWon')}: {player.wins}
                      </p>
                      <p className="text-amber-600">
                        {t('detailTies')}: {player.ties}
                      </p>
                      <p className="text-red-600">
                        {t('detailLost')}: {player.losses}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {isFinished && (
              <div className="mt-8 space-y-4">
                <h4 className="text-lg font-bold text-slate-900">{t('detailMatchesPlayed')}</h4>
                {tournament.rounds.map((round) => (
                  <div key={round.index} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
                    <p className="text-sm font-semibold text-slate-700">
                      {t('detailRound')} {round.index}
                    </p>
                    <div className="mt-3 space-y-2">
                      {round.matches.map((match) => (
                        <div
                          key={match.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-2 text-sm shadow-sm ring-1 ring-slate-100"
                        >
                          <div className="flex flex-col">
                            <span className="font-semibold text-emerald-700">Team 1</span>
                            {match.team1.map((pid) => (
                              <span key={pid} className="text-slate-700">
                                {playerName(pid)}
                              </span>
                            ))}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-lg bg-slate-100 px-3 py-1 font-semibold text-slate-800">
                              {match.score1 ?? '-'}
                            </span>
                            <span className="text-slate-400">-</span>
                            <span className="rounded-lg bg-slate-100 px-3 py-1 font-semibold text-slate-800">
                              {match.score2 ?? '-'}
                            </span>
                          </div>
                          <div className="flex flex-col text-right">
                            <span className="font-semibold text-blue-700">Team 2</span>
                            {match.team2.map((pid) => (
                              <span key={pid} className="text-slate-700">
                                {playerName(pid)}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default TournamentDetailPage

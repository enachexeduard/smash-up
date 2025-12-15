import { Link } from 'react-router-dom'
import { FaBolt, FaChartLine, FaShuffle, FaTrophy } from 'react-icons/fa6'
import { useLanguage } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'

const LandingPage = () => {
  const { t } = useLanguage()
  const features = [
    {
      title: t('landingFeature1Title'),
      description: t('landingFeature1Desc'),
      icon: <FaTrophy className="text-emerald-600" />,
    },
    {
      title: t('landingFeature2Title'),
      description: t('landingFeature2Desc'),
      icon: <FaBolt className="text-blue-600" />,
    },
    {
      title: t('landingFeature3Title'),
      description: t('landingFeature3Desc'),
      icon: <FaShuffle className="text-amber-600" />,
    },
    {
      title: t('landingFeature4Title'),
      description: t('landingFeature4Desc'),
      icon: <FaChartLine className="text-emerald-600" />,
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50 text-slate-900">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 justify-between px-6 py-6">
        <span className="text-xl font-extrabold text-emerald-700">SmashUp</span>
        <nav className="flex flex-wrap items-center gap-3">
          <Link to="/auth" className="secondary-btn">
            {t('navSignIn')}
          </Link>
          <Link to="/auth?mode=signup" className="primary-btn">
            {t('navGetStarted')}
          </Link>
          <LanguageToggle />
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 md:px-6">
        <section className="rounded-3xl bg-white/80 p-10 shadow-card ring-1 ring-slate-200/50">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="space-y-6">
              <p className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
                {t('landingBadge')}
              </p>
              <h1 className="text-4xl font-black leading-tight text-slate-900 md:text-5xl">
                {t('landingTitle')}
              </h1>
              <p className="text-lg text-slate-600">
                {t('landingSubtitle')}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/auth?mode=signup" className="primary-btn">
                  {t('navGetStarted')}
                </Link>
                <Link to="/auth" className="secondary-btn">
                  {t('navSignIn')}
                </Link>
              </div>
            </div>
            <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-blue-50 p-8 shadow-inner ring-1 ring-emerald-100/70">
              <div className="grid gap-4 rounded-2xl bg-white/80 p-6 shadow-card ring-1 ring-slate-100">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wide text-emerald-600">Flow</p>
                  <h3 className="text-xl font-semibold text-slate-900">{t('flowTitle')}</h3>
                  <ul className="space-y-2 text-sm text-slate-600">
                    <li>{t('flowStep1')}</li>
                    <li>{t('flowStep2')}</li>
                    <li>{t('flowStep3')}</li>
                  </ul>
                </div>
                <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 ring-1 ring-emerald-100">
                  {t('landingFeature1Title')}: {t('landingFeature1Desc')}
                  <br />
                  {t('landingFeature3Title')}: {t('landingFeature3Desc')}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-center text-3xl font-extrabold text-slate-900">
            {t('sectionFeaturesHeading')}
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((item) => (
              <div
                key={item.title}
                className="glass-card rounded-2xl p-6 text-center shadow-card transition hover:-translate-y-1"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-2xl">
                  {item.icon}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default LandingPage

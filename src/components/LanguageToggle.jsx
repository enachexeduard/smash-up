import { useLanguage } from '../context/LanguageContext'

const LanguageToggle = ({ className = '' }) => {
  const { language, setLanguage } = useLanguage()
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
        type="button"
        aria-label="Switch to Romanian"
        onClick={() => setLanguage('ro')}
        className={`flex h-9 w-9 items-center justify-center rounded-full border text-lg shadow-sm transition ${
          language === 'ro'
            ? 'border-emerald-500 bg-emerald-50'
            : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        🇷🇴
      </button>
      <button
        type="button"
        aria-label="Switch to English"
        onClick={() => setLanguage('en')}
        className={`flex h-9 w-9 items-center justify-center rounded-full border text-lg shadow-sm transition ${
          language === 'en'
            ? 'border-emerald-500 bg-emerald-50'
            : 'border-slate-200 bg-white hover:border-slate-300'
        }`}
      >
        🇬🇧
      </button>
    </div>
  )
}

export default LanguageToggle

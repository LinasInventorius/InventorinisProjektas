
import './GlobalHeader.css'

function GlobalHeader({
  theme = 'auto',
  variant = 'home',
  onBack,
}) {
  return (
    <header className={`global-header header-${theme}`}>
      <div className="global-header__content">

        <a href="/" className="global-header__brand">
          <span className="global-header__logo">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3 20 7.5 12 12 4 7.5 12 3Z" />
              <path d="M4 7.5v9L12 21v-9" />
              <path d="M20 7.5v9L12 21" />
            </svg>
          </span>

          <span className="global-header__name">
            Inventorius
          </span>
        </a>

        {variant === 'home' ? (
          <span className="global-header__badge">
            DARBO SRITIS
          </span>
        ) : (
          <button
            type="button"
            className="global-header__back"
            onClick={onBack || (() => {
              window.location.href = '/'
            })}
          >
            <span aria-hidden="true">←</span>
            Grįžti į pradžią
          </button>
        )}

      </div>
    </header>
  )
}

export default GlobalHeader

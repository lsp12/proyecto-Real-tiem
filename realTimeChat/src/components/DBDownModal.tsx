export function DBDownModal() {
  return (
    <div className="dbdown-overlay" role="dialog" aria-modal="true" aria-labelledby="dbdown-title">
      <div className="dbdown-card">
        {/* Icon */}
        <div className="dbdown-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Text */}
        <h1 id="dbdown-title" className="dbdown-title">
          Service Temporarily Unavailable
        </h1>
        <p className="dbdown-description">
          The database is currently offline. This is a portfolio demo hosted on a free tier
          that suspends automatically after a period of inactivity.
        </p>

        {/* Contact box */}
        <div className="dbdown-contact-box">
          <p className="dbdown-contact-label">To bring it back online, please contact:</p>
          <a
            href="mailto:jonathankenny852@gmail.com"
            className="dbdown-contact-email"
            id="dbdown-contact-link"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              />
              <polyline points="22,6 12,13 2,6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Contact the site owner
          </a>
        </div>

        {/* Retry */}
        <button
          id="dbdown-retry-btn"
          className="dbdown-retry-btn"
          onClick={() => window.location.reload()}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M1 4v6h6M23 20v-6h-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Try again
        </button>
      </div>
    </div>
  );
}

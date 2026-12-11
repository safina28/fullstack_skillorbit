function SymbolArtwork() {
  return (
    <>
      <ellipse
        cx="24"
        cy="24"
        rx="17.2"
        ry="10.8"
        transform="rotate(-35 24 24)"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        opacity="0.82"
      />
      <path
        d="M31.3 16.7c-1.6-2-4.1-3.1-7.3-3.1-4.3 0-7.3 2.3-7.3 5.5 0 3.1 2.4 4.6 7.3 5.6 4.9 1 7.3 2.5 7.3 5.6 0 3.2-3 5.5-7.3 5.5-3.2 0-5.8-1.2-7.5-3.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m36.7 14.3 2.5-2.5M11.3 33.7l-2.5 2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="40" cy="11" r="2.6" fill="currentColor" />
      <circle cx="8" cy="37" r="2.6" fill="currentColor" />
    </>
  );
}

export function SkillOrbitMark({ className = '', decorative = false }) {
  return (
    <svg
      className={`skillorbit-logo-mark ${className}`}
      viewBox="0 0 48 48"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'SkillOrbit'}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
    >
      <SymbolArtwork />
    </svg>
  );
}

export function SkillOrbitLogo({ inverse = false, compactOnMobile = false, className = '' }) {
  return (
    <span
      className={`skillorbit-logo${inverse ? ' skillorbit-logo--inverse' : ''}${compactOnMobile ? ' skillorbit-logo--compact-mobile' : ''} ${className}`}
    >
      <SkillOrbitMark decorative />
      <span className="skillorbit-logo-wordmark">SkillOrbit</span>
    </span>
  );
}

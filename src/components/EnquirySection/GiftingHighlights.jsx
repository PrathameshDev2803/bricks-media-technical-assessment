function GiftIcon() {
  return (
    <svg
      className="enquire-highlights__icon"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="4" y="10" width="20" height="4.5" rx="1.2" />
      <path d="M6 14.5v8.2a1.3 1.3 0 0 0 1.3 1.3h13.4a1.3 1.3 0 0 0 1.3-1.3v-8.2" />
      <path d="M14 10v14" />
      <path d="M14 10C12.2 6.2 9.2 5 7.4 6.5S8.8 10 14 10Z" />
      <path d="M14 10c1.8-3.8 4.8-5 6.6-3.5S19.2 10 14 10Z" />
    </svg>
  )
}

function SparklesIcon() {
  return (
    <svg
      className="enquire-highlights__icon"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M14 4.5l1.8 5.2L21 11.5l-5.2 1.8L14 18.5l-1.8-5.2L7 11.5l5.2-1.8L14 4.5Z" />
      <path d="M21 18l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
      <path d="M6.5 18.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6Z" />
    </svg>
  )
}

function CorporateIcon() {
  return (
    <svg
      className="enquire-highlights__icon"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="14" cy="9.5" r="3.2" />
      <path d="M8 22.5c.4-3.3 2.8-5.5 6-5.5s5.6 2.2 6 5.5" />
      <circle cx="6.8" cy="12" r="2.2" />
      <path d="M3.5 21.5c.3-2.2 1.8-3.7 3.8-4" />
      <circle cx="21.2" cy="12" r="2.2" />
      <path d="M24.5 21.5c-.3-2.2-1.8-3.7-3.8-4" />
    </svg>
  )
}

const HIGHLIGHTS = [
  { id: 'curated', label: 'Curated Gifting', Icon: GiftIcon },
  { id: 'custom', label: 'Custom Options', Icon: SparklesIcon },
  { id: 'corporate', label: 'Corporate & Bulk Orders', Icon: CorporateIcon },
]

function GiftingHighlights() {
  return (
    <ul
      className="enquire-highlights"
      aria-label="Polka Collective gifting highlights"
    >
      {HIGHLIGHTS.map(({ id, label, Icon }) => (
        <li key={id} className="enquire-highlights__item">
          <span className="enquire-highlights__icon-wrap">
            <Icon />
          </span>
          <span className="enquire-highlights__label">{label}</span>
        </li>
      ))}
    </ul>
  )
}

export default GiftingHighlights

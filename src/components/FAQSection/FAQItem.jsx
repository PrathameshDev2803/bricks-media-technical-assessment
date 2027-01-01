function GiftIcon() {
  return (
    <svg
      className="faq-item__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3.5" y="9.5" width="17" height="3.8" rx="1" />
      <path d="M5.2 13.3v6.5a1 1 0 0 0 1 1h11.6a1 1 0 0 0 1-1v-6.5" />
      <path d="M12 9.5v11.3" />
      <path d="M12 9.5C10.4 6.2 7.8 5.2 6.4 6.6S7.6 9.5 12 9.5Z" />
      <path d="M12 9.5c1.6-3.3 4.2-4.3 5.6-2.9S16.4 9.5 12 9.5Z" />
    </svg>
  )
}

function SlidersIcon() {
  return (
    <svg
      className="faq-item__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 7h8M16 7h4" />
      <circle cx="14" cy="7" r="2" />
      <path d="M4 12h4M12 12h8" />
      <circle cx="10" cy="12" r="2" />
      <path d="M4 17h10M18 17h2" />
      <circle cx="16" cy="17" r="2" />
    </svg>
  )
}

function BuildingIcon() {
  return (
    <svg
      className="faq-item__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4.5 20.5h15" />
      <path d="M6.5 20.5V5.5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v15" />
      <path d="M14.5 10.5h2a1 1 0 0 1 1 1v9" />
      <path d="M9 8h2M9 11.5h2M9 15h2" />
      <path d="M10.5 20.5v-2.8" />
    </svg>
  )
}

function BoxesIcon() {
  return (
    <svg
      className="faq-item__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 3.8 16.2 6 12 8.2 7.8 6 12 3.8Z" />
      <path d="M7.8 6v4.4L12 12.6l4.2-2.2V6" />
      <path d="M12 8.2v4.4" />
      <path d="M7.8 10.4 4 12.4l4.1 2.2 3.9-2" />
      <path d="M4 12.4v4.4l4.1 2.2 3.9-2v-4.4" />
      <path d="M16.2 10.4 20 12.4l-4.1 2.2-3.9-2" />
      <path d="M20 12.4v4.4l-4.1 2.2-3.9-2" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg
      className="faq-item__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5v4.8l3.2 2" />
    </svg>
  )
}

function TruckIcon() {
  return (
    <svg
      className="faq-item__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3.5 7.5h10v8.5h-10z" />
      <path d="M13.5 10h3.7l2.8 3.2V16h-6.5" />
      <circle cx="7.3" cy="17.2" r="1.8" />
      <circle cx="16.8" cy="17.2" r="1.8" />
    </svg>
  )
}

function QuoteIcon() {
  return (
    <svg
      className="faq-item__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5.5 6.5h13a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H11l-4.5 3v-3H5.5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z" />
      <circle cx="8.8" cy="12" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="0.85" fill="currentColor" stroke="none" />
      <circle cx="15.2" cy="12" r="0.85" fill="currentColor" stroke="none" />
    </svg>
  )
}

function ScallopBadge({ iconKey }) {
  const Icon = ICON_COMPONENTS[iconKey] || GiftIcon

  return (
    <span className="faq-item__badge" aria-hidden="true">
      <svg
        className="faq-item__badge-ring"
        viewBox="0 1 48 48"
        fill="none"
        focusable="false"
      >
        <path
          d="M24 3c3.5 0 6 2 8.7 3.2 2.9 1.2 6.2 1 8.3 3.2 2.2 2.2 2 5.4 3.2 8.3C45.4 20.4 47 22.8 47 26s-1.8 5.8-3.1 8.4c-1.3 2.7-1.1 5.9-3.2 8-2.2 2.1-5.4 1.8-8.2 3C29.8 46.5 27.3 47 24 47s-5.9-1-8.5-2.1c-2.8-1.2-6-.9-8.1-3-2.1-2.1-1.9-5.3-3.2-8C2.9 31.3 1 29 1 25.8s1.9-5.5 3.2-8.1c1.3-2.8 1-6 3.1-8.1 2.2-2.2 5.4-1.9 8.2-3.2C18.1 5.2 20.5 3 24 3Z"
          className="faq-item__badge-path"
        />
      </svg>
      <Icon />
    </span>
  )
}

function ChevronIcon() {
  return (
    <svg
      className="faq-item__chevron"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 7.5 10 12.5 15 7.5" />
    </svg>
  )
}

const ICON_COMPONENTS = {
  gift: GiftIcon,
  sliders: SlidersIcon,
  building: BuildingIcon,
  boxes: BoxesIcon,
  clock: ClockIcon,
  truck: TruckIcon,
  quote: QuoteIcon,
}

function FAQItem({
  item,
  index,
  isOpen,
  onToggle,
  onKeyDown,
  registerTrigger,
}) {
  const triggerId = `faq-trigger-${item.id}`
  const panelId = `faq-panel-${item.id}`

  return (
    <article
      className={`faq-item${isOpen ? ' faq-item--open' : ''}`}
      data-faq-id={item.id}
    >
      <h3 className="faq-item__heading">
        <button
          ref={(el) => registerTrigger(index, el)}
          id={triggerId}
          type="button"
          className="faq-item__trigger"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => onToggle(index)}
          onKeyDown={(event) => onKeyDown(event, index)}
        >
          <ScallopBadge iconKey={item.icon} />
          <span className="faq-item__question">{item.question}</span>
          <ChevronIcon />
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        className="faq-item__panel"
        inert={!isOpen}
      >
        <div className="faq-item__panel-inner">
          <div className="faq-item__answer-wrap">
            <span className="faq-item__answer-accent" aria-hidden="true" />
            <p className="faq-item__answer">{item.answer}</p>
          </div>
        </div>
      </div>
    </article>
  )
}

export default FAQItem

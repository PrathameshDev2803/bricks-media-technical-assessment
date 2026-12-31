import Button from '../Button/Button.jsx'
import showcaseImg from '../../assets/corporate-gifting-showcase.webp'
import heroPetalsImg from '../../assets/hero-petals.webp'
import './CorporateGifting.css'

function GiftIcon() {
  return (
    <svg
      className="corporate-gifting__icon"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="4" y="10" width="20" height="4.2" rx="1" />
      <path d="M6 14.2V22a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 22 22v-7.8" />
      <path d="M14 10v13.5" />
      <path d="M14 10c-2-3.4-4.8-4.4-6-2.8-1.2 1.5.2 2.8 6 2.8Z" />
      <path d="M14 10c2-3.4 4.8-4.4 6-2.8 1.2 1.5-.2 2.8-6 2.8Z" />
    </svg>
  )
}

function TagIcon() {
  return (
    <svg
      className="corporate-gifting__icon"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4.5 13.8V6a1.5 1.5 0 0 1 1.5-1.5h7.8a1.5 1.5 0 0 1 1.06.44l8.2 8.2a1.5 1.5 0 0 1 0 2.12l-7.8 7.8a1.5 1.5 0 0 1-2.12 0l-8.2-8.2a1.5 1.5 0 0 1-.44-1.06Z" />
      <circle cx="9.6" cy="9.6" r="1.5" />
    </svg>
  )
}

function BoxesIcon() {
  return (
    <svg
      className="corporate-gifting__icon"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M14 4.5l5 2.7v5.4L14 15.3l-5-2.7V7.2l5-2.7Z" />
      <path d="M9 7.2l5 2.7 5-2.7" />
      <path d="M14 9.9v5.4" />
      <path d="M8.5 13.6l4.6 2.5v5.2l-4.6 2.5-4.5-2.5v-5.2l4.5-2.5Z" />
      <path d="M19.5 13.6l4.5 2.5v5.2l-4.5 2.5-4.6-2.5v-5.2l4.6-2.5Z" />
    </svg>
  )
}

function TruckIcon() {
  return (
    <svg
      className="corporate-gifting__icon"
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3.5 8.5h12.5v10H3.5z" />
      <path d="M16 11.5h4.8l3.7 4v3h-8.5z" />
      <circle cx="8" cy="19.5" r="2.2" />
      <circle cx="19.8" cy="19.5" r="2.2" />
    </svg>
  )
}

const SERVICES = [
  {
    id: 'bespoke-hampers',
    title: 'Bespoke Hampers',
    description: 'Curated gifts tailored to your requirements.',
    Icon: GiftIcon,
    accent: 'pink',
  },
  {
    id: 'custom-branding',
    title: 'Custom Branding',
    description: 'Personalised packaging and brand elements.',
    Icon: TagIcon,
    accent: 'purple',
  },
  {
    id: 'thoughtful-curation',
    title: 'Thoughtful Curation',
    description: 'Products selected with purpose and care.',
    Icon: BoxesIcon,
    accent: 'pink',
  },
  {
    id: 'end-to-end',
    title: 'End-to-End Gifting',
    description: 'Support from concept to final presentation.',
    Icon: TruckIcon,
    accent: 'purple',
  },
]

function SectionDecor() {
  return (
    <div className="corporate-gifting__decor" aria-hidden="true">
      {/* Soft top-right pink wash */}
      <span className="corporate-gifting__wash" />

      {/* Delicate botanical line art in upper-right corner */}
      <svg
        className="corporate-gifting__sprig"
        viewBox="0 0 170 130"
        fill="none"
        focusable="false"
      >
        <path
          d="M160 12C134 52 104 86 64 118"
          stroke="var(--cg-gold)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M126 52c-26 2-46 14-58 34 26-2 46-12 58-34Z"
          stroke="var(--cg-gold)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M104 78c-22 6-40 20-48 40 24-4 40-18 48-40Z"
          stroke="var(--cg-gold)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M138 36c6 26 2 48-10 66-12-22-8-46 10-66Z"
          stroke="var(--cg-gold)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M114 66c8 24 8 46-2 64-12-18-12-44 2-64Z"
          stroke="var(--cg-gold)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </svg>

      {/* Soft pink foreground petals peeking from bottom-left & bottom-right */}
      <img
        src={heroPetalsImg}
        alt=""
        width="420"
        height="471"
        className="corporate-gifting__petals corporate-gifting__petals--left"
      />
      <img
        src={heroPetalsImg}
        alt=""
        width="420"
        height="471"
        className="corporate-gifting__petals corporate-gifting__petals--right"
      />

      {/* Continuous sweeping golden ribbon line through center to right */}
      <svg
        className="corporate-gifting__ribbon"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        fill="none"
        focusable="false"
      >
        <defs>
          <linearGradient
            id="cg-ribbon-fade"
            x1="0"
            y1="0"
            x2="1"
            y2="0"
          >
            <stop offset="0%" stopColor="#c9a227" stopOpacity="0" />
            <stop offset="22%" stopColor="#c9a227" stopOpacity="0" />
            <stop offset="32%" stopColor="#c9a227" stopOpacity="0.88" />
            <stop offset="82%" stopColor="#c9a227" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#e3d2ae" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        <path
          d="M280 96C400 104 490 96 580 86c120-14 218-48 358-28 128 18 232 46 376 14 52-12 96-22 140-18"
          stroke="url(#cg-ribbon-fade)"
          strokeWidth="1.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />

        {/* Delicate companion shimmer hairline near center-right */}
        <path
          d="M520 96c108-10 198-44 334-32 118 10 226 42 362 20"
          stroke="#c9a227"
          strokeWidth="0.75"
          strokeOpacity="0.32"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Bottom-right champagne bow & tilted gift tag */}
      <div className="corporate-gifting__tag-wrap">
        <svg
          className="corporate-gifting__bow"
          viewBox="0 0 160 66"
          fill="none"
          focusable="false"
        >
          <path
            d="M80 34C56 8 24 6 12 24c-8 12 10 26 42 20 12-2 20-6 26-10Z"
            fill="#ead7b7"
            stroke="#c9a227"
            strokeWidth="1"
            strokeOpacity="0.55"
          />
          <path
            d="M80 34C104 8 136 6 148 24c8 12-10 26-42 20-12-2-20-6-26-10Z"
            fill="#e3cca4"
            stroke="#c9a227"
            strokeWidth="1"
            strokeOpacity="0.55"
          />
          <path
            d="M72 38C56 48 40 56 26 62M88 38c16 10 32 18 46 24"
            stroke="#c9a227"
            strokeWidth="1.15"
            strokeOpacity="0.5"
            strokeLinecap="round"
          />
          <ellipse
            cx="80"
            cy="34"
            rx="10"
            ry="7.5"
            fill="#dfc394"
            stroke="#c9a227"
            strokeWidth="1"
            strokeOpacity="0.65"
          />
        </svg>

        <div className="corporate-gifting__tag">
          <span className="corporate-gifting__tag-hole" />
          <span className="corporate-gifting__tag-text">
            For Your
            <br />
            Team, Clients
            <br />
            &amp; Occasions
          </span>
          <svg
            className="corporate-gifting__tag-lotus"
            viewBox="0 0 24 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            focusable="false"
          >
            <path d="M12 2c-2 3-2.6 5.4-2.6 7.4 0 2 1.2 3.2 2.6 3.2s2.6-1.2 2.6-3.2C14.6 7.4 14 5 12 2Z" />
            <path d="M9.4 9.6C7 9 5 7 4.4 4.2c2.8 0 4.8 1.4 6 3.4" />
            <path d="M14.6 9.6C17 9 19 7 19.6 4.2c-2.8 0-4.8 1.4-6 3.4" />
          </svg>
        </div>
      </div>
    </div>
  )
}

function CorporateGifting() {
  return (
    <section
      className="corporate-gifting"
      aria-labelledby="corporate-gifting-heading"
    >
      <SectionDecor />

      <div className="corporate-gifting__inner">
        {/* Left column (~42%): organically circular-framed hamper photo + badge */}
        <div className="corporate-gifting__visual">
          <div className="corporate-gifting__frame">
            <span className="corporate-gifting__ring" aria-hidden="true" />
            <div className="corporate-gifting__photo-wrap">
              <img
                src={showcaseImg}
                alt="Curated luxury cream linen corporate hamper on a travertine plinth with a blush-lavender candle, cotton pouch, amber honey jar with dried lavender, pastel floral tea tin, miniature wrapped gifts, pink hydrangeas, and a cascading champagne silk ribbon"
                width="880"
                height="880"
                loading="lazy"
                className="corporate-gifting__photo"
              />
            </div>

            {/* Silk ribbon tail matched to photo's real champagne colour & width */}
            <svg
              className="corporate-gifting__tail"
              viewBox="0 0 380 165"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <linearGradient
                  id="cg-photo-tail"
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="0.72"
                >
                  <stop offset="0%" stopColor="#cdb39c" stopOpacity="0" />
                  <stop offset="10%" stopColor="#ddceba" stopOpacity="0.94" />
                  <stop offset="28%" stopColor="#ebe1ce" stopOpacity="0.96" />
                  <stop offset="52%" stopColor="#d4be9f" stopOpacity="0.88" />
                  <stop offset="78%" stopColor="#c9a227" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#c9a227" stopOpacity="0" />
                </linearGradient>
                <linearGradient
                  id="cg-photo-tail-line"
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="0.72"
                >
                  <stop offset="0%" stopColor="#c9a227" stopOpacity="0" />
                  <stop offset="40%" stopColor="#c9a227" stopOpacity="0" />
                  <stop offset="68%" stopColor="#c9a227" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#c9a227" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              {/* Broad satin ribbon tapering smoothly from photo's exact width to fine line */}
              <path
                d="M36 0C68 58 142 122 266 142c44 7 82 6 112 2-46 10-96 12-146 2C118 122 48 64 2 8Z"
                fill="url(#cg-photo-tail)"
              />
              {/* Fine golden ribbon line emerging gently once silk narrows */}
              <path
                d="M110 92C162 124 224 144 300 146c32 1 58-1 80-4"
                stroke="url(#cg-photo-tail-line)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>

            <div className="corporate-gifting__badge">
              <GiftIcon />
              <span className="corporate-gifting__badge-text">
                Corporate
                <br />
                Gifting
                <br />
                Experts
              </span>
            </div>
          </div>
        </div>

        {/* Right column (~58%): intro, 2×2 service cards, CTA */}
        <div className="corporate-gifting__content">
          <p className="corporate-gifting__eyebrow">
            <span
              className="corporate-gifting__eyebrow-line"
              aria-hidden="true"
            />
            <span>Beyond Ordinary Gifting</span>
            <span
              className="corporate-gifting__eyebrow-line"
              aria-hidden="true"
            />
          </p>

          <h2
            id="corporate-gifting-heading"
            className="corporate-gifting__title"
          >
            Thoughtfully Crafted.
            <br />
            Beautifully{' '}
            <span className="corporate-gifting__title-accent">
              Personalised.
              <svg
                className="corporate-gifting__underline"
                viewBox="0 0 260 20"
                fill="none"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M4 15C72 5 162 3 256 11"
                  stroke="var(--cg-gold)"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>

          <p className="corporate-gifting__copy">
            From meaningful employee appreciation to memorable client gifts, we
            create gifting experiences that reflect your brand and make every
            occasion special.
          </p>

          <div className="corporate-gifting__grid">
            {SERVICES.map(({ id, title, description, Icon, accent }) => (
              <article key={id} className="corporate-gifting__card">
                <span
                  className={`corporate-gifting__card-accent corporate-gifting__card-accent--${accent}`}
                  aria-hidden="true"
                />
                <span
                  className="corporate-gifting__icon-badge"
                  aria-hidden="true"
                >
                  <Icon />
                </span>
                <div className="corporate-gifting__card-text">
                  <h3 className="corporate-gifting__card-title">{title}</h3>
                  <p className="corporate-gifting__card-desc">{description}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="corporate-gifting__cta">
            <Button variant="primary" to="/enquire-now" arrow>
              Let&apos;s Create Together
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CorporateGifting

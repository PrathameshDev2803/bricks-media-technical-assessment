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
            {/* Orbital gold arc: fades in from bottom, arches high at top, sweeps close & fades out */}
            <svg
              className="corporate-gifting__ring"
              viewBox="0 0 540 580"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <linearGradient
                  id="cg-arch-orbit"
                  x1="0"
                  y1="1"
                  x2="0"
                  y2="0"
                >
                  <stop offset="0%" stopColor="#c9a227" stopOpacity="0" />
                  <stop offset="18%" stopColor="#c9a227" stopOpacity="0" />
                  <stop offset="38%" stopColor="#c9a227" stopOpacity="0.28" />
                  <stop offset="62%" stopColor="#c9a227" stopOpacity="0.78" />
                  <stop offset="84%" stopColor="#c9a227" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="#c9a227" stopOpacity="1" />
                </linearGradient>
              </defs>
              <path
                d="M46 474C22 368 18 258 44 172 80 56 174 10 272 10c116 0 206 58 232 172 20 86 14 170-6 252"
                stroke="url(#cg-arch-orbit)"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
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

            <div className="corporate-gifting__badge">
              {/* Scalloped "biscuit" wax-seal silhouette with crisp gold outline */}
              <svg
                className="corporate-gifting__badge-seal"
                viewBox="0 0 140 140"
                fill="none"
                aria-hidden="true"
                focusable="false"
              >
                <defs>
                  <radialGradient
                    id="cg-seal-fill"
                    cx="40%"
                    cy="32%"
                    r="68%"
                  >
                    <stop offset="0%" stopColor="#fdf9f1" />
                    <stop offset="100%" stopColor="#f6ebd5" />
                  </radialGradient>
                </defs>
                <path
                  d="M 134.70,70.00 L 133.71,72.50 L 131.31,74.83 L 128.83,76.96 L 127.58,79.12 L 128.10,81.56 L 129.80,84.36 L 131.37,87.31 L 131.53,89.99 L 129.82,92.07 L 126.82,93.54 L 123.80,94.80 L 121.95,96.47 L 121.68,98.94 L 122.44,102.13 L 123.02,105.42 L 122.34,108.03 L 120.07,109.48 L 116.76,109.94 L 113.50,110.21 L 111.22,111.22 L 110.21,113.50 L 109.94,116.76 L 109.48,120.07 L 108.03,122.34 L 105.42,123.02 L 102.13,122.44 L 98.94,121.68 L 96.47,121.95 L 94.80,123.80 L 93.54,126.82 L 92.07,129.82 L 89.99,131.53 L 87.31,131.37 L 84.36,129.80 L 81.56,128.10 L 79.12,127.58 L 76.96,128.83 L 74.83,131.31 L 72.50,133.71 L 70.00,134.70 L 67.50,133.71 L 65.17,131.31 L 63.04,128.83 L 60.88,127.58 L 58.44,128.10 L 55.64,129.80 L 52.69,131.37 L 50.01,131.53 L 47.93,129.82 L 46.46,126.82 L 45.20,123.80 L 43.53,121.95 L 41.06,121.68 L 37.87,122.44 L 34.58,123.02 L 31.97,122.34 L 30.52,120.07 L 30.06,116.76 L 29.79,113.50 L 28.78,111.22 L 26.50,110.21 L 23.24,109.94 L 19.93,109.48 L 17.66,108.03 L 16.98,105.42 L 17.56,102.13 L 18.32,98.94 L 18.05,96.47 L 16.20,94.80 L 13.18,93.54 L 10.18,92.07 L 8.47,89.99 L 8.63,87.31 L 10.20,84.36 L 11.90,81.56 L 12.42,79.12 L 11.17,76.96 L 8.69,74.83 L 6.29,72.50 L 5.30,70.00 L 6.29,67.50 L 8.69,65.17 L 11.17,63.04 L 12.42,60.88 L 11.90,58.44 L 10.20,55.64 L 8.63,52.69 L 8.47,50.01 L 10.18,47.93 L 13.18,46.46 L 16.20,45.20 L 18.05,43.53 L 18.32,41.06 L 17.56,37.87 L 16.98,34.58 L 17.66,31.97 L 19.93,30.52 L 23.24,30.06 L 26.50,29.79 L 28.78,28.78 L 29.79,26.50 L 30.06,23.24 L 30.52,19.93 L 31.97,17.66 L 34.58,16.98 L 37.87,17.56 L 41.06,18.32 L 43.53,18.05 L 45.20,16.20 L 46.46,13.18 L 47.93,10.18 L 50.01,8.47 L 52.69,8.63 L 55.64,10.20 L 58.44,11.90 L 60.88,12.42 L 63.04,11.17 L 65.17,8.69 L 67.50,6.29 L 70.00,5.30 L 72.50,6.29 L 74.83,8.69 L 76.96,11.17 L 79.12,12.42 L 81.56,11.90 L 84.36,10.20 L 87.31,8.63 L 89.99,8.47 L 92.07,10.18 L 93.54,13.18 L 94.80,16.20 L 96.47,18.05 L 98.94,18.32 L 102.13,17.56 L 105.42,16.98 L 108.03,17.66 L 109.48,19.93 L 109.94,23.24 L 110.21,26.50 L 111.22,28.78 L 113.50,29.79 L 116.76,30.06 L 120.07,30.52 L 122.34,31.97 L 123.02,34.58 L 122.44,37.87 L 121.68,41.06 L 121.95,43.53 L 123.80,45.20 L 126.82,46.46 L 129.82,47.93 L 131.53,50.01 L 131.37,52.69 L 129.80,55.64 L 128.10,58.44 L 127.58,60.88 L 128.83,63.04 L 131.31,65.17 L 133.71,67.50 Z"
                  fill="url(#cg-seal-fill)"
                  stroke="#d9be72"
                  strokeWidth="1.25"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="corporate-gifting__badge-inner">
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

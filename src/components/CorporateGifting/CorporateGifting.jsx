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

      {/* Flowing gold ribbon-like line along the bottom */}
      <svg
        className="corporate-gifting__ribbon"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        fill="none"
        focusable="false"
      >
        <path
          d="M-20 56C160 18 320 82 510 58c190-24 310-62 500-22 160 34 310 38 450-10"
          stroke="var(--cg-gold)"
          strokeWidth="1.15"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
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

import { Reveal } from '../Animations/index.js'
import GiftingHighlights from './GiftingHighlights.jsx'
import EnquiryForm from './EnquiryForm.jsx'
import enquireHamperImg from '../../assets/enquire-hamper.webp'
import './EnquirySection.css'

function EnquirySection({ visualSrc = enquireHamperImg }) {
  return (
    <section
      id="enquiry-section"
      className="enquire-section"
      aria-labelledby="enquire-section-heading"
    >
      {/* Subtle brand-matched ambient washes */}
      <div className="enquire-section__decor" aria-hidden="true">
        <span className="enquire-section__wash enquire-section__wash--pink" />
        <span className="enquire-section__wash enquire-section__wash--purple" />
        <svg
          className="enquire-section__sprig enquire-section__sprig--top-right"
          viewBox="0 0 180 120"
          fill="none"
          focusable="false"
        >
          <path
            d="M174 4c-26 30-56 54-92 68"
            stroke="var(--gold)"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d="M138 36c-12-16-26-22-40-18 8 14 22 22 40 18Z"
            stroke="var(--gold)"
            strokeWidth="1"
            strokeLinejoin="round"
            opacity="0.4"
          />
          <path
            d="M116 54c-14-12-28-14-42-8 10 12 26 16 42 8Z"
            stroke="var(--gold)"
            strokeWidth="1"
            strokeLinejoin="round"
            opacity="0.35"
          />
        </svg>
      </div>

      <div className="enquire-section__container">
        <div className="enquire-section__grid">
          {/* Left Column — Editorial Introduction + Gifting Visual */}
          <div className="enquire-editorial">
            <Reveal variant="fade-up" duration={560}>
              <div className="enquire-editorial__intro">
                <div className="enquire-editorial__eyebrow">
                  <span
                    className="enquire-editorial__eyebrow-line enquire-editorial__eyebrow-line--left"
                    aria-hidden="true"
                  />
                  <span>EXPLORE WITH POLKA</span>
                  <span
                    className="enquire-editorial__eyebrow-line enquire-editorial__eyebrow-line--right"
                    aria-hidden="true"
                  />
                </div>

                <h1
                  id="enquire-section-heading"
                  className="enquire-editorial__heading"
                >
                  Let&apos;s Create Something Special
                </h1>

                <p className="enquire-editorial__description">
                  Tell us about your gifting needs and our team will get in
                  touch with a curated solution tailored for you.
                </p>

                <GiftingHighlights />
              </div>
            </Reveal>

            <Reveal
              variant="fade-up"
              delay={120}
              duration={680}
              className="enquire-editorial__visual-reveal"
            >
              <figure className="enquire-editorial__visual">
                <img
                  src={visualSrc}
                  alt="Blush pink Polka Collective gift hamper tied with a satin gold ribbon, delicate florals, and a warm glowing candle"
                  width="1152"
                  height="683"
                  className="enquire-editorial__image"
                />
              </figure>
            </Reveal>
          </div>

          {/* Right Column — Refined Enquiry Form Card */}
          <div className="enquire-form-col">
            <Reveal variant="fade-up" delay={90} duration={640}>
              <EnquiryForm />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

export default EnquirySection

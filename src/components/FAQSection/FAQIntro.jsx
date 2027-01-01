import { Reveal } from '../Animations/index.js'
import faqHamperImg from '../../assets/faq-hamper.webp'

function BotanicalSprigUpper() {
  return (
    <svg
      className="faq-intro__sprig faq-intro__sprig--upper"
      viewBox="0 0 110 130"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M18 124C36 86 64 48 92 14"
        stroke="var(--gold)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M36 96C20 76 18 54 30 40c14 14 16 36 6 56Z"
        stroke="var(--gold)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M54 70C42 50 42 30 56 18c12 16 12 36-2 52Z"
        stroke="var(--gold)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M72 46c10-16 24-22 34-18-6 16-20 24-34 18Z"
        stroke="var(--gold)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M44 98c16-10 34-10 48-2-14 12-32 14-48 2Z"
        stroke="var(--gold)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M64 70c16-8 30-6 42 4-14 10-30 8-42-4Z"
        stroke="var(--gold)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BotanicalSprigLower() {
  return (
    <svg
      className="faq-intro__sprig faq-intro__sprig--lower"
      viewBox="0 0 90 150"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M44 144C32 106 28 66 36 16"
        stroke="var(--gold)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M34 96C18 82 10 64 16 48c16 12 24 30 18 48Z"
        stroke="var(--gold)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M34 64C22 48 20 30 28 18c12 14 14 32 6 46Z"
        stroke="var(--gold)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M38 112c16-12 28-24 36-40-16 8-30 22-36 40Z"
        stroke="var(--gold)"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M36 78c14-12 26-24 32-38-14 8-26 20-32 38Z"
        stroke="var(--gold)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function FAQIntro({ visualSrc = faqHamperImg }) {
  function handleEnquireClick(event) {
    const target = document.getElementById('enquiry-section')
    if (!target) return

    event.preventDefault()
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    target.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    })

    const nameInput = document.getElementById('enquiry-name')
    if (nameInput) {
      window.setTimeout(
        () => nameInput.focus({ preventScroll: true }),
        prefersReduced ? 0 : 480,
      )
    }
  }

  return (
    <div className="faq-intro">
      {/* Overlapping asymmetrical blush-pink organic shapes (no arch/gate) */}
      <div className="faq-intro__shapes" aria-hidden="true">
        <span className="faq-intro__blob faq-intro__blob--primary" />
        <span className="faq-intro__blob faq-intro__blob--secondary" />
        <BotanicalSprigUpper />
        <BotanicalSprigLower />
      </div>

      <Reveal variant="fade-up" duration={560}>
        <div className="faq-intro__content">
          <div className="faq-intro__eyebrow">
            <span>FAQ</span>
            <span className="faq-intro__eyebrow-line" aria-hidden="true" />
          </div>

          <h2 id="faq-section-heading" className="faq-intro__heading">
            <span className="faq-intro__line faq-intro__line--1">
              Frequently
            </span>{' '}
            <span className="faq-intro__line faq-intro__line--2">Asked</span>{' '}
            <span className="faq-intro__line faq-intro__line--3">
              Questions
            </span>
          </h2>

          <p className="faq-intro__description">
            Have a question? Here are some quick answers to help you explore
            gifting with Polka Collective.
          </p>

          <a
            href="#enquiry-section"
            className="faq-intro__cta"
            onClick={handleEnquireClick}
          >
            <span className="faq-intro__cta-muted">Still have a question?</span>{' '}
            <strong className="faq-intro__cta-strong">Enquire Now</strong>
            <span className="faq-intro__cta-arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>
      </Reveal>

      <Reveal
        variant="fade-up"
        delay={140}
        duration={680}
        className="faq-intro__visual-reveal"
      >
        <figure className="faq-intro__visual">
          <img
            src={visualSrc}
            alt="Blush pink Polka Collective gift box tied with a champagne-gold ribbon on a warm stone plinth with baby's breath and a glowing gold candle"
            width="1152"
            height="683"
            loading="lazy"
            className="faq-intro__image"
          />
        </figure>
      </Reveal>
    </div>
  )
}

export default FAQIntro

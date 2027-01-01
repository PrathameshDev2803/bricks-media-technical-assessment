import { Link } from 'react-router-dom'
import polkaLogo from '../../assets/polka-logo-color.webp'
import './Footer.css'

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Our Story', to: '/our-story' },
  { label: 'Our Collection', to: '/our-collection' },
  { label: 'Experience', to: '/experience' },
  { label: 'Enquire Now', to: '/enquire-now' },
]

function InstagramIcon() {
  return (
    <svg
      className="polka-footer__social-svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.15"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg
      className="polka-footer__social-svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="0.35"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6.9 8.7a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1ZM5.55 10h2.7v8.4h-2.7V10Zm4.4 0h2.58v1.15h.04c.36-.68 1.24-1.4 2.55-1.4 2.73 0 3.23 1.78 3.23 4.1v4.55h-2.7v-4.03c0-.96-.02-2.2-1.35-2.2-1.35 0-1.56 1.05-1.56 2.13v4.1h-2.69V10Z" />
    </svg>
  )
}

function PinterestIcon() {
  return (
    <svg
      className="polka-footer__social-svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="0.35"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12.1 4.2c-4.3 0-6.6 2.86-6.6 5.98 0 1.45.78 3.26 2.04 3.84.19.09.3.05.34-.13.04-.14.2-.77.27-1.06.03-.1.01-.19-.07-.29-.42-.5-.76-1.43-.76-2.29 0-2.21 1.68-4.35 4.54-4.35 2.47 0 4.2 1.67 4.2 4.06 0 2.7-1.37 4.57-3.16 4.57-.99 0-1.73-.81-1.49-1.81.28-1.19.83-2.48.83-3.34 0-.77-.42-1.41-1.28-1.41-1.01 0-1.83 1.04-1.83 2.44 0 .89.3 1.49.3 1.49s-1 4.21-1.19 5c-.31 1.33-.04 3.1-.02 3.26.02.1.14.13.2.05.08-.1 1.15-1.7 1.45-2.83.1-.4.53-2.03.53-2.03.28.53 1.09.98 1.95.98 2.57 0 4.42-2.36 4.42-5.29 0-2.82-2.32-5.06-5.22-5.06Z" />
    </svg>
  )
}

const SOCIAL_ITEMS = [
  { id: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { id: 'linkedin', label: 'LinkedIn', Icon: LinkedInIcon },
  { id: 'pinterest', label: 'Pinterest', Icon: PinterestIcon },
]

const LEGAL_ITEMS = [
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms & Conditions' },
]

function FooterDecor() {
  return (
    <div className="polka-footer__decor" aria-hidden="true">
      {/* Upper-left flowing gold curve + soft pink petal blur */}
      <span className="polka-footer__wash polka-footer__wash--pink" />
      <svg
        className="polka-footer__curve polka-footer__curve--left"
        viewBox="0 0 260 64"
        fill="none"
        focusable="false"
      >
        <path
          d="M-8 50C44 10 112 4 176 20c28 7 54 12 78 6"
          stroke="#c9a227"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </svg>

      {/* Upper-right flowing gold curve + soft purple/pink petal wash */}
      <span className="polka-footer__wash polka-footer__wash--purple" />
      <svg
        className="polka-footer__curve polka-footer__curve--right"
        viewBox="0 0 260 64"
        fill="none"
        focusable="false"
      >
        <path
          d="M268 48C216 14 148 8 88 22 58 29 30 30 6 20"
          stroke="#c9a227"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
      </svg>

      {/* Delicate botanical line illustration peeking from right edge */}
      <svg
        className="polka-footer__sprig"
        viewBox="0 0 110 130"
        fill="none"
        focusable="false"
      >
        <path
          d="M104 124C84 86 68 50 56 14"
          stroke="#c9a227"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <path
          d="M78 72c-22-4-40-16-50-36 22 4 40 16 50 36Z"
          stroke="#c9a227"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M90 98c-22 2-40-6-56-22 22-2 40 6 56 22Z"
          stroke="#c9a227"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <path
          d="M68 46c12-16 24-26 38-30-6 18-18 28-38 30Z"
          stroke="#c9a227"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

function Footer() {
  return (
    <footer className="polka-footer">
      <FooterDecor />

      <div className="polka-footer__inner">
        <div className="polka-footer__main">
          {/* Section A — Brand Logo */}
          <div className="polka-footer__brand">
            <img
              src={polkaLogo}
              alt="Polka Collective"
              width="220"
              height="100"
              loading="lazy"
              className="polka-footer__logo"
            />
          </div>

          <span className="polka-footer__v-divider" aria-hidden="true" />

          {/* Section B — Brand Description & Inactive Social Icons */}
          <div className="polka-footer__about">
            <p className="polka-footer__tagline">
              Thoughtfully curated gifts for people, teams and life&apos;s
              special moments.
            </p>

            <div
              className="polka-footer__socials"
              role="group"
              aria-label="Social media profiles (inactive preview)"
            >
              {SOCIAL_ITEMS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  className="polka-footer__social-btn"
                  aria-label={`${label} (inactive)`}
                >
                  <Icon />
                </button>
              ))}
            </div>
          </div>

          <span className="polka-footer__v-divider" aria-hidden="true" />

          {/* Section C — Active Quick Links */}
          <nav
            className="polka-footer__nav"
            aria-labelledby="polka-footer-nav-heading"
          >
            <div className="polka-footer__nav-header">
              <h2
                id="polka-footer-nav-heading"
                className="polka-footer__heading"
              >
                Quick Links
              </h2>
              <span className="polka-footer__heading-bar" aria-hidden="true" />
            </div>

            <ul className="polka-footer__links">
              {QUICK_LINKS.map((item, idx) => (
                <li key={item.to} className="polka-footer__link-item">
                  <Link to={item.to} className="polka-footer__link">
                    {item.label}
                  </Link>
                  {idx < QUICK_LINKS.length - 1 && (
                    <span
                      className="polka-footer__link-sep"
                      aria-hidden="true"
                    />
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Bottom Legal Bar */}
        <div className="polka-footer__bottom">
          <p className="polka-footer__copyright">
            © 2026 Polka Collective. All Rights Reserved.
          </p>

          <div
            className="polka-footer__legal"
            role="group"
            aria-label="Legal notices (inactive preview)"
          >
            {LEGAL_ITEMS.map((item, idx) => (
              <span key={item.id} className="polka-footer__legal-item">
                <button type="button" className="polka-footer__legal-btn">
                  {item.label}
                </button>
                {idx < LEGAL_ITEMS.length - 1 && (
                  <span
                    className="polka-footer__legal-sep"
                    aria-hidden="true"
                  />
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer

import { Link } from 'react-router-dom'
import heroHamperImg from '../assets/hero-hamper.jpg'
import heroPetalsImg from '../assets/hero-petals.webp'
import './Home.css'

function HeroDecor() {
  return (
    <div className="hero__decor" aria-hidden="true">
      {/* Out-of-focus pink floral petals peeking from lower-left corner */}
      <img
        src={heroPetalsImg}
        alt=""
        width="420"
        height="471"
        className="hero__petals"
      />

      {/* Delicate sweeping gold curve in lower-left corner */}
      <svg
        className="hero__curve hero__curve--bottom-left"
        viewBox="0 0 560 170"
        fill="none"
        focusable="false"
      >
        <path
          d="M-12 162C46 92 128 52 214 68c84 16 146 66 238 66 42 0 78-10 108-26"
          stroke="var(--gold)"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

function Home() {
  return (
    <main className="home">
      <section className="hero" aria-labelledby="hero-heading">
        <HeroDecor />

        {/* Delicate curved gold line arching gently above the hero image */}
        <svg
          className="hero__curve hero__curve--top-right"
          viewBox="0 0 520 220"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M12 198C78 72 204 12 346 28c64 7 120 34 164 74"
            stroke="var(--gold)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>

        <div className="hero__inner">
          <div className="hero__content">
            <p className="hero__eyebrow">
              <span className="hero__eyebrow-line" aria-hidden="true" />
              <span>The Gifting Collective</span>
              <span className="hero__eyebrow-line" aria-hidden="true" />
            </p>

            <h1 id="hero-heading" className="hero__title">
              Happiness,
              <br />
              <span className="hero__title-line">
                beautifully{' '}
                <span className="hero__title-accent">
                  boxed.
                  <svg
                    className="hero__underline"
                    viewBox="0 0 210 20"
                    fill="none"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      d="M4 15C56 5 128 3 206 11"
                      stroke="var(--gold)"
                      strokeWidth="3.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>
            </h1>

            <p className="hero__copy">
              Thoughtful gifting, thoughtfully created. We bring people closer
              through meaningful gifts and memorable experiences.
            </p>

            <div className="hero__actions">
              <Link
                to="/our-collection"
                className="hero__btn hero__btn--primary"
              >
                <span>Explore Our Collection</span>
                <span className="hero__btn-arrow" aria-hidden="true">
                  →
                </span>
              </Link>

              <Link
                to="/enquire-now"
                className="hero__btn hero__btn--secondary"
              >
                Let&apos;s Create Together
              </Link>
            </div>
          </div>

          <div className="hero__media">
            {/* Delicate curved gold arc shown above left edge of image on mobile */}
            <svg
              className="hero__curve hero__curve--mobile"
              viewBox="0 0 360 150"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M6 144C26 52 94 12 184 18c54 4 110 22 170 52"
                stroke="var(--gold)"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </svg>

            <img
              src={heroHamperImg}
              alt="Open luxury cream linen gift hamper with watercolor botanical artwork, lit lavender candle, cotton pouch, lavender jar, floral tea tin, stationery boxes, pink hydrangeas, and a warm glowing votive candle on draped ivory silk"
              width="1248"
              height="832"
              className="hero__image"
            />
          </div>
        </div>
      </section>
    </main>
  )
}

export default Home

import { Link } from 'react-router-dom'
import Button from '../components/Button/Button.jsx'
import heroHamperImg from '../assets/hero-hamper.jpg'
import heroPetalsImg from '../assets/hero-petals.webp'
import festiveImg from '../assets/category-festive.webp'
import corporateImg from '../assets/category-corporate.webp'
import weddingsImg from '../assets/category-weddings.webp'
import bespokeImg from '../assets/category-bespoke.webp'
import './Home.css'

function LotusIcon() {
  return (
    <svg
      className="categories__icon"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M16 7c-3 4-4 8-4 11 0 3 1.8 5 4 5s4-2 4-5c0-3-1-7-4-11Z" />
      <path d="M12 18c-3.5-1-6.5-4-7.5-8 4 0 7.2 2 9 5" />
      <path d="M20 18c3.5-1 6.5-4 7.5-8-4 0-7.2 2-9 5" />
      <path d="M5 17c2.5 5 6.8 7 11 7s8.5-2 11-7c-3.5 0-6.2 1-8.5 3.2" />
      <path d="M13.5 20.2C11.2 18 8.5 17 5 17" />
    </svg>
  )
}

function BriefcaseIcon() {
  return (
    <svg
      className="categories__icon"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="4" y="10" width="24" height="16" rx="2.5" />
      <path d="M11.5 10V7.5A2 2 0 0 1 13.5 5.5h5a2 2 0 0 1 2 2V10" />
      <path d="M4 16.5c3.8 1.8 8 2.6 12 2.6s8.2-.8 12-2.6" />
      <path d="M16 17v3.2" />
    </svg>
  )
}

function RingsIcon() {
  return (
    <svg
      className="categories__icon"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12.5" cy="18.5" r="6.8" />
      <circle cx="19.5" cy="18.5" r="6.8" />
      <path d="M10 11.7l2.5-3.2 2.5 3.2" />
      <path d="M10.5 9.2h4" />
    </svg>
  )
}

function GiftBoxIcon() {
  return (
    <svg
      className="categories__icon"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="4" y="10.5" width="24" height="5" rx="1.2" />
      <path d="M6.5 15.5V25a1.5 1.5 0 0 0 1.5 1.5h16a1.5 1.5 0 0 0 1.5-1.5v-9.5" />
      <path d="M16 10.5v16" />
      <path d="M16 10.5c-2.2-4-5.4-5.2-7-3.4-1.5 1.8.2 3.4 7 3.4Z" />
      <path d="M16 10.5c2.2-4 5.4-5.2 7-3.4 1.5 1.8-.2 3.4-7 3.4Z" />
    </svg>
  )
}

const GIFTING_CATEGORIES = [
  {
    id: 'festive',
    title: 'Festive & Seasonal Gifting',
    description: 'Celebrate meaningful moments all year round.',
    image: festiveImg,
    alt: 'Floral gift box with cream satin ribbon beside a glowing brass diya, saffron laddoos, and marigold petals',
    imagePosition: '88% center',
    Icon: LotusIcon,
  },
  {
    id: 'corporate',
    title: 'Corporate & Employee Gifting',
    description: 'Thoughtful gifts to appreciate and inspire.',
    image: corporateImg,
    alt: 'Deep teal luxury corporate gift hamper with cream tumbler, amber honey and nut jars, and linen pouch',
    imagePosition: '92% center',
    Icon: BriefcaseIcon,
  },
  {
    id: 'weddings',
    title: 'Weddings & Special Occasions',
    description: "Curated gifting for life's big and beautiful moments.",
    image: weddingsImg,
    alt: 'Blush floral drawstring potli bag with silk tassels beside a matching octagonal wedding favour box on a brass tray',
    imagePosition: '78% center',
    Icon: RingsIcon,
  },
  {
    id: 'bespoke',
    title: 'Bespoke Gift Hampers',
    description: 'Custom, brand-aligned gifts for every need.',
    image: bespokeImg,
    alt: 'Open cream linen bespoke gift hamper with blush plaid scarf, fluted reed diffuser, matte gold tea caddy, honey jar, wax-sealed handmade stationery, vintage brass scissors, and champagne ribbon',
    imagePosition: '28% center',
    Icon: GiftBoxIcon,
  },
]

function CategoriesDecor() {
  return (
    <div className="categories__decor" aria-hidden="true">
      {/* Subtle pink petal echoes at top-left & bottom-left edges */}
      <img
        src={heroPetalsImg}
        alt=""
        width="420"
        height="471"
        className="categories__petals categories__petals--top"
      />
      <img
        src={heroPetalsImg}
        alt=""
        width="420"
        height="471"
        className="categories__petals categories__petals--bottom"
      />

      {/* Delicate sweeping gold curves near section edges */}
      <svg
        className="categories__curve categories__curve--top-left"
        viewBox="0 0 360 110"
        fill="none"
        focusable="false"
      >
        <path
          d="M-8 96C68 58 148 34 252 14c36-7 68-10 100-12"
          stroke="var(--gold)"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>

      <svg
        className="categories__curve categories__curve--bottom-left"
        viewBox="0 0 480 90"
        fill="none"
        focusable="false"
      >
        <path
          d="M-12 72C68 18 172 16 276 48c58 18 122 28 194 34"
          stroke="var(--gold)"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>

      <svg
        className="categories__curve categories__curve--bottom-right"
        viewBox="0 0 540 120"
        fill="none"
        focusable="false"
      >
        <path
          d="M0 114C140 94 282 70 546 18"
          stroke="var(--gold)"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>

      {/* Delicate botanical leaf sprig at bottom-right corner */}
      <svg
        className="categories__sprig"
        viewBox="0 0 180 150"
        fill="none"
        focusable="false"
      >
        <path
          d="M168 144C144 96 116 56 80 20"
          stroke="var(--gold)"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M138 96c-28-2-50-16-62-36 28 2 50 14 62 36Z"
          stroke="var(--gold)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M114 64c-26-4-44-20-52-42 26 4 44 18 52 42Z"
          stroke="var(--gold)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M148 112c6-28 2-52-10-70-12 24-8 50 10 70Z"
          stroke="var(--gold)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M126 78c10-26 10-48 2-66-14 20-16 46-2 66Z"
          stroke="var(--gold)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M150 120c-26 6-52 2-70-12 26-8 52-4 70 12Z"
          stroke="var(--gold)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

function CardWaveVertical() {
  return (
    <svg
      className="categories__wave categories__wave--desktop"
      viewBox="0 0 60 300"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M28 0C56 42 48 86 26 128 8 164 18 202 40 242c12 24 8 44-14 58H62V0H28Z"
        fill="var(--bg)"
      />
      <path
        d="M28 0C56 42 48 86 26 128 8 164 18 202 40 242c12 24 8 44-14 58"
        stroke="var(--gold)"
        strokeWidth="2.4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

function CardWaveHorizontal() {
  return (
    <svg
      className="categories__wave categories__wave--mobile"
      viewBox="0 0 360 44"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M0 18C68 4 128 34 198 22c60-10 116 12 162-6v30H0V18Z"
        fill="var(--bg)"
      />
      <path
        d="M0 18C68 4 128 34 198 22c60-10 116 12 162-6"
        stroke="var(--gold)"
        strokeWidth="2.4"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

function CardDecor() {
  return (
    <div className="categories__card-decor" aria-hidden="true">
      {/* Soft pink organic corner accent at top-right */}
      <svg
        className="categories__card-pink"
        viewBox="0 0 120 90"
        fill="none"
        focusable="false"
      >
        <path
          d="M22 0c8 26 28 40 56 48 18 5 32 18 42 36V0H22Z"
          fill="#f5c6d8"
          opacity="0.72"
        />
      </svg>

      {/* Delicate gold botanical leaf sprig at bottom-right */}
      <svg
        className="categories__card-sprig"
        viewBox="0 0 120 96"
        fill="none"
        focusable="false"
      >
        <path
          d="M110 92C88 68 62 46 34 28"
          stroke="var(--gold)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M66 48c-20-2-36-12-46-26 20-2 38 6 46 26Z"
          stroke="var(--gold)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M90 66c6-20 2-38-10-50-10 18-6 38 10 50Z"
          stroke="var(--gold)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M72 60c-18 8-38 8-54-2 16-10 38-10 54 2Z"
          stroke="var(--gold)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M94 74c-20 10-42 10-60 0 18-10 42-10 60 0Z"
          stroke="var(--gold)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

function CategoriesSection() {
  return (
    <section
      className="categories"
      aria-labelledby="categories-heading"
    >
      <CategoriesDecor />

      <div className="categories__inner">
        <header className="categories__intro">
          <p className="categories__eyebrow">
            <span className="categories__eyebrow-line" aria-hidden="true" />
            <span>The Gifting Collective</span>
            <span className="categories__eyebrow-line" aria-hidden="true" />
          </p>

          <h2 id="categories-heading" className="categories__title">
            More than gifts. Moments that{' '}
            <span className="categories__title-accent">
              matter.
              <svg
                className="categories__underline"
                viewBox="0 0 210 20"
                fill="none"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M4 15C56 5 128 3 206 11"
                  stroke="var(--gold)"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>

          <p className="categories__copy">
            Every gift tells a story. We bring together thoughtful products,
            creative design and beautiful packaging to make every occasion
            memorable.
          </p>
        </header>

        <div className="categories__grid">
          {GIFTING_CATEGORIES.map(
            ({ id, title, description, image, alt, imagePosition, Icon }) => (
              <Link
                key={id}
                to="/our-collection"
                className="categories__card"
              >
                <div className="categories__card-media">
                  <img
                    src={image}
                    alt={alt}
                    width="840"
                    height="560"
                    loading="lazy"
                    style={{ objectPosition: imagePosition }}
                    className="categories__card-img"
                  />
                  <CardWaveVertical />
                  <CardWaveHorizontal />
                </div>

                <div className="categories__card-body">
                  <CardDecor />
                  <div className="categories__card-content">
                    <Icon />
                    <h3 className="categories__card-title">{title}</h3>
                    <p className="categories__card-desc">{description}</p>
                  </div>
                </div>
              </Link>
            )
          )}
        </div>

        <div className="categories__cta">
          <Button variant="primary" to="/our-collection" arrow>
            Discover Our Collection
          </Button>
        </div>
      </div>
    </section>
  )
}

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
              <Button variant="primary" to="/our-collection" arrow>
                Explore Our Collection
              </Button>

              <Button variant="secondary" to="/enquire-now">
                Let&apos;s Create Together
              </Button>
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

      <CategoriesSection />
    </main>
  )
}

export default Home

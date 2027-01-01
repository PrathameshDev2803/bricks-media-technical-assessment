import Button from '../Button/Button.jsx'
import giftBoxImg from '../../assets/our-story-gift-box.webp'
import giftTagImg from '../../assets/our-story-gift-tag.webp'
import './OurStoryHero.css'

function HeroBackground() {
  return (
    <div className="our-story-hero__bg" aria-hidden="true">
      {/* Subtle warm sunlight glow behind main copy and collage */}
      <span className="our-story-hero__sunlight" />

      {/* Subtle paper-grain overlay */}
      <span className="our-story-hero__grain" />

      {/* Top-left layered pastel blush & lavender organic sweep */}
      <svg
        className="our-story-hero__shape our-story-hero__shape--top-left"
        viewBox="0 0 460 220"
        fill="none"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path
          d="M0 0h392c-34 52-92 84-168 88C136 93 66 130 0 202V0Z"
          fill="var(--pink)"
          opacity="0.46"
        />
        <path
          d="M0 0h288c-38 44-96 68-168 70C68 72 28 100 0 144V0Z"
          fill="var(--purple)"
          opacity="0.42"
        />
        <path
          d="M0 166C68 96 146 82 232 76c68-5 124-28 164-76"
          stroke="var(--purple)"
          strokeWidth="1.4"
          opacity="0.5"
        />
      </svg>

      {/* Soft lavender vertical curve grazing the far-left edge */}
      <svg
        className="our-story-hero__shape our-story-hero__shape--left-edge"
        viewBox="0 0 220 560"
        fill="none"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path
          d="M0 0c94 74 134 186 116 302-16 102-66 196-116 258H0V0Z"
          fill="var(--purple)"
          opacity="0.28"
        />
      </svg>

      {/* Soft pastel pink & lavender sweep framing the bottom-right corner */}
      <svg
        className="our-story-hero__shape our-story-hero__shape--bottom-right"
        viewBox="0 0 560 240"
        fill="none"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path
          d="M28 240C72 134 198 62 356 44c76-9 144 0 204 20v176H28Z"
          fill="var(--purple)"
          opacity="0.54"
        />
        <path
          d="M126 240C188 158 296 104 426 94c48-4 94 2 134 14v132H126Z"
          fill="var(--pink)"
          opacity="0.34"
        />
      </svg>

      {/* Flowing golden satin ribbon sweeping gracefully across the bottom-left */}
      <svg
        className="our-story-hero__ribbon"
        viewBox="0 0 680 180"
        fill="none"
        focusable="false"
      >
        <defs>
          <linearGradient id="osh-ribbon-body" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8A6A0C" />
            <stop offset="18%" stopColor="#C9A227" />
            <stop offset="38%" stopColor="#EBD27C" />
            <stop offset="56%" stopColor="#C9A227" />
            <stop offset="76%" stopColor="#F0DB8E" />
            <stop offset="92%" stopColor="#B88E1A" />
            <stop offset="100%" stopColor="#8A6A0C" />
          </linearGradient>
          <linearGradient id="osh-ribbon-under" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#725608" />
            <stop offset="52%" stopColor="#A68018" />
            <stop offset="100%" stopColor="#7C5E09" />
          </linearGradient>
          <linearGradient id="osh-ribbon-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF6D6" stopOpacity="0" />
            <stop offset="35%" stopColor="#FFF6D6" stopOpacity="0.65" />
            <stop offset="68%" stopColor="#FFF6D6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFF6D6" stopOpacity="0" />
          </linearGradient>
          <filter id="osh-ribbon-shadow" x="-8%" y="-28%" width="116%" height="175%">
            <feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#5B5044" floodOpacity="0.16" />
          </filter>
        </defs>

        <g filter="url(#osh-ribbon-shadow)">
          {/* Single delicate undulating gold satin ribbon hugging the bottom edge */}
          <path
            d="M0 184C62 126 148 106 244 120c82 12 154 24 234 2 48-13 94-12 146 14 20 10 38 26 56 48h-44c-16-18-32-30-50-38-44-18-84-16-126-4-84 24-162 12-242 0-76-12-136 2-182 42H0Z"
            fill="url(#osh-ribbon-body)"
          />
          {/* Subtle darker satin twist crease along the dip */}
          <path
            d="M244 120c82 12 154 24 234 2-18 12-40 20-66 24-60 9-116 0-168-8-14-2-28-4-42-5 14-5 28-10 42-13Z"
            fill="url(#osh-ribbon-under)"
            opacity="0.34"
          />
          {/* Delicate satin specular highlight gliding along the upper curve */}
          <path
            d="M24 168C86 126 164 114 248 126c80 12 152 24 230 2 44-12 88-11 138 13"
            stroke="url(#osh-ribbon-sheen)"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.72"
          />
        </g>
      </svg>

      {/* Subtle gold botanical hairline behind top-left of collage */}
      <svg
        className="our-story-hero__line-accent"
        viewBox="0 0 380 120"
        fill="none"
        focusable="false"
      >
        <path
          d="M8 104C94 34 216 8 370 28"
          stroke="var(--gold)"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.38"
        />
      </svg>
    </div>
  )
}

function BabyBreathSprig() {
  return (
    <svg
      className="our-story-hero__babys-breath"
      viewBox="0 0 180 210"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Fine delicate stems */}
      <g stroke="#9B8664" strokeWidth="1.25" strokeLinecap="round" opacity="0.82">
        <path d="M150 202C122 154 90 104 42 42" />
        <path d="M112 140C98 102 96 66 104 34" />
        <path d="M90 108C66 100 44 102 22 114" />
        <path d="M100 120C118 98 136 86 156 80" />
        <path d="M74 84C72 58 64 38 48 22" />
        <path d="M62 66C42 58 26 56 12 62" />
      </g>
      {/* Tiny soft cream-ivory blossoms */}
      <g stroke="#C9A227" strokeWidth="0.45" strokeOpacity="0.45">
        <circle cx="42" cy="40" r="4.8" fill="#FDF8EE" />
        <circle cx="34" cy="47" r="3.4" fill="#FAF1DE" />
        <circle cx="52" cy="48" r="3.1" fill="#FFFDF8" />
        <circle cx="49" cy="24" r="4.2" fill="#FDF8EE" />
        <circle cx="58" cy="31" r="2.8" fill="#F4E9D2" />
        <circle cx="104" cy="34" r="5" fill="#FFFDF8" />
        <circle cx="94" cy="42" r="3.3" fill="#FAF1DE" />
        <circle cx="114" cy="43" r="3.8" fill="#F8EFDC" />
        <circle cx="100" cy="56" r="3" fill="#FFFDF8" />
        <circle cx="118" cy="60" r="3.4" fill="#FDF8EE" />
        <circle cx="24" cy="112" r="4.4" fill="#FDF8EE" />
        <circle cx="34" cy="102" r="3.1" fill="#FAF1DE" />
        <circle cx="36" cy="120" r="3.2" fill="#FFFDF8" />
        <circle cx="16" cy="62" r="3.9" fill="#FDF8EE" />
        <circle cx="26" cy="54" r="3" fill="#FFFDF8" />
        <circle cx="72" cy="62" r="3.6" fill="#FAF1DE" />
        <circle cx="80" cy="78" r="3.2" fill="#FFFDF8" />
        <circle cx="152" cy="80" r="4.4" fill="#FDF8EE" />
        <circle cx="140" cy="89" r="3.2" fill="#FAF1DE" />
        <circle cx="136" cy="72" r="3" fill="#FFFDF8" />
        <circle cx="126" cy="108" r="3.1" fill="#F8EFDC" />
      </g>
    </svg>
  )
}

function DriedGoldSprig() {
  return (
    <svg
      className="our-story-hero__dried-sprig"
      viewBox="0 0 180 150"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="#8A6A0C" strokeWidth="1.5" strokeLinecap="round" opacity="0.88">
        <path d="M18 140C54 96 102 52 158 14" />
        <path d="M74 88C84 62 96 42 114 26" />
        <path d="M92 72C122 68 144 62 164 52" />
        <path d="M110 56C118 34 126 18 136 6" />
      </g>
      {/* Golden dried seed buds */}
      <g fill="#C9A227" stroke="#8A6A0C" strokeWidth="0.6" strokeOpacity="0.55">
        <ellipse cx="158" cy="14" rx="6.5" ry="2.8" transform="rotate(-34 158 14)" />
        <ellipse cx="146" cy="24" rx="5.5" ry="2.4" transform="rotate(-55 146 24)" />
        <ellipse cx="163" cy="28" rx="5.2" ry="2.2" transform="rotate(-14 163 28)" />
        <ellipse cx="136" cy="7" rx="5.8" ry="2.4" transform="rotate(-68 136 7)" />
        <ellipse cx="125" cy="20" rx="5.2" ry="2.2" transform="rotate(-76 125 20)" />
        <ellipse cx="134" cy="34" rx="5.4" ry="2.3" transform="rotate(-18 134 34)" />
        <ellipse cx="164" cy="52" rx="6.2" ry="2.6" transform="rotate(-18 164 52)" />
        <ellipse cx="150" cy="58" rx="5.2" ry="2.3" transform="rotate(8 150 58)" />
        <ellipse cx="136" cy="64" rx="5" ry="2.2" transform="rotate(-28 136 64)" />
        <ellipse cx="114" cy="26" rx="5.6" ry="2.4" transform="rotate(-60 114 26)" />
        <ellipse cx="99" cy="40" rx="5" ry="2.2" transform="rotate(-78 99 40)" />
        <ellipse cx="106" cy="50" rx="4.6" ry="2.1" transform="rotate(-22 106 50)" />
        <ellipse cx="86" cy="58" rx="4.8" ry="2.1" transform="rotate(-58 86 58)" />
      </g>
    </svg>
  )
}

function WaxSeal() {
  return (
    <svg
      className="our-story-hero__seal-svg"
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="osh-wax-outer" cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#F1D985" />
          <stop offset="32%" stopColor="#CFA630" />
          <stop offset="68%" stopColor="#9C7812" />
          <stop offset="100%" stopColor="#725608" />
        </radialGradient>
        <radialGradient id="osh-wax-rim" cx="30%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#F7E4A1" />
          <stop offset="45%" stopColor="#C9A227" />
          <stop offset="85%" stopColor="#8A6A0C" />
          <stop offset="100%" stopColor="#6B5007" />
        </radialGradient>
        <radialGradient id="osh-wax-well" cx="58%" cy="62%" r="65%">
          <stop offset="0%" stopColor="#E6C761" />
          <stop offset="55%" stopColor="#BA9220" />
          <stop offset="100%" stopColor="#82630B" />
        </radialGradient>
      </defs>

      {/* Organic poured gold wax outer pool */}
      <path
        d="M58 8c15-2 29 5 39 14 11 10 17 24 16 39-1 14-7 29-17 38-11 10-25 14-40 13-15-1-29-8-38-19C9 82 6 67 8 52c2-15 10-28 22-36C39 10 49 9 58 8Z"
        fill="url(#osh-wax-outer)"
      />
      {/* Raised sculpted wax lip highlight */}
      <path
        d="M60 15c13-1 25 4 33 13 8 9 12 20 11 32-1 12-6 23-14 31-9 8-20 12-32 11-12-1-23-6-31-15-8-9-11-21-9-33 2-12 8-23 18-30 7-6 15-8 24-9Z"
        fill="none"
        stroke="#F6E29C"
        strokeWidth="1.6"
        strokeOpacity="0.45"
      />
      {/* Recessed inner ring */}
      <circle
        cx="60"
        cy="60"
        r="34"
        fill="url(#osh-wax-well)"
        stroke="url(#osh-wax-rim)"
        strokeWidth="5.5"
      />
      <circle
        cx="60"
        cy="60"
        r="31"
        fill="none"
        stroke="#6B5007"
        strokeWidth="1"
        strokeOpacity="0.5"
      />
      {/* Embossed minimalist lotus emblem */}
      <g
        transform="translate(60 63)"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Soft highlight offset for embossed feel */}
        <g stroke="#F8E7AC" strokeWidth="1.9" strokeOpacity="0.6" transform="translate(-0.7 -0.8)">
          <path d="M0 -18C-6 -10 -7 -2 0 7 7 -2 6 -10 0 -18Z" />
          <path d="M-2 7C-10 3 -15 -3 -16 -11 -9 -10 -4 -5 -2 7Z" />
          <path d="M2 7C10 3 15 -3 16 -11 9 -10 4 -5 2 7Z" />
          <path d="M-3 8C-12 7 -19 4 -22 -2 -14 -4 -8 1 -3 8Z" />
          <path d="M3 8C12 7 19 4 22 -2 14 -4 8 1 3 8Z" />
        </g>
        {/* Deep recessed stroke */}
        <g stroke="#6E5307" strokeWidth="1.5" strokeOpacity="0.9">
          <path d="M0 -18C-6 -10 -7 -2 0 7 7 -2 6 -10 0 -18Z" />
          <path d="M-2 7C-10 3 -15 -3 -16 -11 -9 -10 -4 -5 -2 7Z" />
          <path d="M2 7C10 3 15 -3 16 -11 9 -10 4 -5 2 7Z" />
          <path d="M-3 8C-12 7 -19 4 -22 -2 -14 -4 -8 1 -3 8Z" />
          <path d="M3 8C12 7 19 4 22 -2 14 -4 8 1 3 8Z" />
        </g>
      </g>
      {/* Subtle lower-right rim specular gleam */}
      <path
        d="M90 88a42 42 0 0 1-24 14"
        fill="none"
        stroke="#F8E7AC"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.38"
      />
    </svg>
  )
}

function DecklePaperBackdrop() {
  return (
    <svg
      className="our-story-hero__paper-bg"
      viewBox="0 0 210 320"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="osh-paper-fill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FAF3E8" />
          <stop offset="55%" stopColor="#F5EBDD" />
          <stop offset="100%" stopColor="#EFE1CE" />
        </linearGradient>
      </defs>
      {/* Subtle organic deckle-edged cotton paper silhouette */}
      <path
        d="M5 4l9 1 11-2 10 2 13-1 11 1 14-2 12 2 12-1 13 2 11-2 14 1 12-1 11 2 12-2 13 2 12-1 11 2 11-1 3 12-2 14 2 15-1 13 1 15-2 14 2 16-1 13 1 15-2 15 1 14 1 15-2 14 2 14-1 15 1 14-2 13 2 15-1 14 1 14-2 12 1 11-10-1-12 2-12-2-13 1-11-2-13 1-12-2-11 2-13-1-11 2-14-1-12 2-12-2-12 1-12-2-13 2-12-1-12 1-11-2-3-11 2-14-2-15 1-14-1-15 2-13-2-16 1-14-1-14 2-14-2-15 1-14-1-14 2-14-1-14 1-14-2-14 1-14-1-14 2-13-1-14 1-12Z"
        fill="url(#osh-paper-fill)"
        stroke="#E3D2AE"
        strokeWidth="1"
      />
    </svg>
  )
}

function BotanicalSketch() {
  return (
    <svg
      className="our-story-hero__paper-sketch"
      viewBox="0 0 110 120"
      fill="none"
      stroke="var(--ink)"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {/* Main delicate stem */}
      <path d="M22 106C38 82 54 58 68 28" opacity="0.82" />
      {/* Top bloom */}
      <path d="M68 28c-6-10-3-18 6-22 4 8 3 16-6 22Z" opacity="0.8" />
      <path d="M68 28c-11-4-17-12-16-21 9 2 15 9 16 21Z" opacity="0.8" />
      <path d="M68 28c9-6 17-6 24-1-6 8-14 8-24 1Z" opacity="0.8" />
      {/* Upper leaves */}
      <path d="M56 54c-14-4-24-13-28-24 13 2 24 10 28 24Z" opacity="0.78" />
      <path d="M56 54c-10-8-18-16-24-21" strokeWidth="0.8" opacity="0.55" />
      <path d="M56 54c14-2 25-9 32-19-12 0-23 7-32 19Z" opacity="0.78" />
      <path d="M56 54c10-6 18-11 25-15" strokeWidth="0.8" opacity="0.55" />
      {/* Lower leaves */}
      <path d="M40 78c-15-1-27-7-34-16 14-1 26 5 34 16Z" opacity="0.78" />
      <path d="M40 78c14 2 27-2 36-10-13-3-26 1-36 10Z" opacity="0.78" />
      {/* Small side bud */}
      <path d="M44 72c10 10 14 20 12 30-10-6-14-16-12-30Z" opacity="0.72" />
    </svg>
  )
}

function OurStoryHero() {
  return (
    <section
      className="our-story-hero"
      aria-labelledby="our-story-hero-heading"
    >
      <HeroBackground />

      <div className="our-story-hero__inner">
        {/* Layer 2: Expressive left editorial copy */}
        <div className="hero-content">
          <p className="our-story-hero__eyebrow">
            <span>Our Story</span>
            <span className="our-story-hero__eyebrow-line" aria-hidden="true" />
          </p>

          <h1 id="our-story-hero-heading" className="our-story-hero__title">
            <span className="our-story-hero__title-top">A Journey in</span>
            <em className="our-story-hero__title-accent">
              Thoughtful Gifting
            </em>
          </h1>

          <p className="our-story-hero__copy">
            The story of Polka Collective is one of creativity, care and a deep
            belief in the power of thoughtful gifts.
          </p>

          <div className="our-story-hero__cta-wrap">
            <Button
              variant="primary"
              to="/our-collection"
              arrow
              className="our-story-hero__cta"
            >
              Our Collection
            </Button>
          </div>
        </div>

        {/* Layer 3: Art-directed scrapbook collage */}
        <div className="hero-visual">
          {/* Soft lavender crescent nestled between the overlapping photos */}
          <span className="our-story-hero__collage-accent" aria-hidden="true" />

          {/* Airy baby's breath sprig behind top-left of main photograph */}
          <BabyBreathSprig />

          {/* Primary photograph: curated cream gift box */}
          <figure className="our-story-hero__photo our-story-hero__photo--main">
            <div className="our-story-hero__frame our-story-hero__frame--main">
              <img
                src={giftBoxImg}
                alt="Curated cream linen gift box tied with a golden-amber satin ribbon bow and surrounded by delicate cream baby's breath flowers on warm neutral linen"
                width="1080"
                height="810"
                decoding="async"
                fetchPriority="high"
                className="our-story-hero__img"
              />
            </div>
          </figure>

          {/* Secondary overlapping Polaroid-style close-up photograph */}
          <figure className="our-story-hero__photo our-story-hero__photo--polaroid">
            <div className="our-story-hero__frame our-story-hero__frame--polaroid">
              <img
                src={giftTagImg}
                alt="Close-up of a deckle-edged cream gift tag embossed with a delicate gold lotus emblem, tied with natural twine beside dried blush-pink flowers"
                width="680"
                height="680"
                decoding="async"
                className="our-story-hero__img"
              />
            </div>
          </figure>

          {/* Decorative deckle-edged paper card */}
          <div className="our-story-hero__paper-card" aria-hidden="true">
            <DecklePaperBackdrop />
            <div className="our-story-hero__paper-content">
              <BotanicalSketch />
              <p className="our-story-hero__paper-text">
                Gifts with
                <br />
                Meaning
              </p>
              <svg
                className="our-story-hero__paper-underline"
                viewBox="0 0 88 10"
                fill="none"
                focusable="false"
              >
                <path
                  d="M4 6.5C28 3.5 58 2.8 84 4.5"
                  stroke="var(--ink)"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  opacity="0.72"
                />
              </svg>
            </div>
          </div>

          {/* Embossed gold wax seal with dried golden sprig */}
          <div className="our-story-hero__seal" aria-hidden="true">
            <DriedGoldSprig />
            <WaxSeal />
          </div>
        </div>
      </div>
    </section>
  )
}

export default OurStoryHero

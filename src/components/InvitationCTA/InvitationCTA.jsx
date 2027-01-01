import { useEffect, useRef, useState } from 'react'
import Button from '../Button/Button.jsx'
import InvitationPanel from '../InvitationPanel/InvitationPanel.jsx'
import flatlayBgImg from '../../assets/cta-flatlay-bg.webp'
import flatlayMobileBgImg from '../../assets/cta-flatlay-mobile.webp'
import './InvitationCTA.css'

function InvitationCTA() {
  const sectionRef = useRef(null)
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined') return true
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return prefersReduced || !('IntersectionObserver' in window)
  })

  useEffect(() => {
    if (isVisible) return undefined
    const node = sectionRef.current
    if (!node) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.18 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [isVisible])

  return (
    <section
      ref={sectionRef}
      className={`invitation-cta${isVisible ? ' invitation-cta--visible' : ''}`}
      aria-labelledby="invitation-cta-heading"
    >
      {/* Sunlit cream silk & gifting flat-lay framing backdrop (responsive art direction) */}
      <div className="invitation-cta__backdrop" aria-hidden="true">
        <picture className="invitation-cta__picture">
          <source media="(max-width: 767px)" srcSet={flatlayMobileBgImg} />
          <img
            src={flatlayBgImg}
            alt=""
            width="1344"
            height="756"
            loading="lazy"
            className="invitation-cta__bg-img"
          />
        </picture>
      </div>

      <div className="invitation-cta__inner">
        <InvitationPanel
          variant="compact"
          className="invitation-cta__panel"
          headingId="invitation-cta-heading"
          eyebrow="HAVE A GIFTING IDEA IN MIND?"
          title="Let's Make Gifting More Meaningful."
          description="Whether it's for your team, clients or a special occasion, we'd love to bring your gifting idea to life."
        >
          <Button variant="primary" to="/enquire-now" arrow>
            Let&apos;s Create Together
          </Button>

          <Button variant="secondary" to="/enquire-now">
            Enquire Now
          </Button>
        </InvitationPanel>
      </div>
    </section>
  )
}

export default InvitationCTA

import Button from '../Button/Button.jsx'
import InvitationPanel from '../InvitationPanel/InvitationPanel.jsx'
import { useInView } from '../Animations'
import flatlayBgImg from '../../assets/cta-flatlay-bg.webp'
import flatlayMobileBgImg from '../../assets/cta-flatlay-mobile.webp'
import './InvitationCTA.css'

function InvitationCTA() {
  const [sectionRef, isVisible] = useInView({
    threshold: 0.18,
    rootMargin: '0px',
    once: true,
  })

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

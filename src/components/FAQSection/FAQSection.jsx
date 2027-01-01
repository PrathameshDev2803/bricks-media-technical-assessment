import { Reveal } from '../Animations/index.js'
import FAQIntro from './FAQIntro.jsx'
import FAQAccordion from './FAQAccordion.jsx'
import './FAQSection.css'

function FAQSection({ visualSrc }) {
  return (
    <section
      id="faq-section"
      className="faq-section"
      aria-labelledby="faq-section-heading"
    >
      <div className="faq-section__container">
        <div className="faq-section__grid">
          <FAQIntro visualSrc={visualSrc} />

          <div className="faq-section__accordion-col">
            <Reveal variant="fade-up" delay={100} duration={620}>
              <FAQAccordion />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

export default FAQSection

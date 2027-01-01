import { useEffect } from 'react'
import EnquirySection from '../components/EnquirySection/EnquirySection.jsx'
import FAQSection from '../components/FAQSection/FAQSection.jsx'

function EnquireNow() {
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Enquire Now — Polka Collective'
    return () => {
      document.title = previousTitle
    }
  }, [])

  return (
    <main className="enquire-page">
      <EnquirySection />
      <FAQSection />
    </main>
  )
}

export default EnquireNow

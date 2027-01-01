import { useEffect } from 'react'
import EnquirySection from '../components/EnquirySection/EnquirySection.jsx'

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
    </main>
  )
}

export default EnquireNow

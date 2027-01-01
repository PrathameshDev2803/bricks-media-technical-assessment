import { useRef, useState } from 'react'
import FAQItem from './FAQItem.jsx'
import { FAQ_ITEMS } from './faqData.js'

function FAQAccordion({ items = FAQ_ITEMS, defaultOpenIndex = 0 }) {
  const [activeFaq, setActiveFaq] = useState(defaultOpenIndex)
  const triggerRefs = useRef([])

  function registerTrigger(index, element) {
    triggerRefs.current[index] = element
  }

  function handleToggle(index) {
    setActiveFaq((current) => (current === index ? -1 : index))
  }

  function handleKeyDown(event, index) {
    const count = items.length
    if (!count) return

    let targetIndex = null

    if (event.key === 'ArrowDown') {
      targetIndex = (index + 1) % count
    } else if (event.key === 'ArrowUp') {
      targetIndex = (index - 1 + count) % count
    } else if (event.key === 'Home') {
      targetIndex = 0
    } else if (event.key === 'End') {
      targetIndex = count - 1
    }

    if (targetIndex !== null) {
      event.preventDefault()
      triggerRefs.current[targetIndex]?.focus()
    }
  }

  return (
    <div className="faq-accordion" aria-label="Frequently Asked Questions">
      {items.map((item, index) => (
        <FAQItem
          key={item.id}
          item={item}
          index={index}
          isOpen={activeFaq === index}
          onToggle={handleToggle}
          onKeyDown={handleKeyDown}
          registerTrigger={registerTrigger}
        />
      ))}
    </div>
  )
}

export default FAQAccordion

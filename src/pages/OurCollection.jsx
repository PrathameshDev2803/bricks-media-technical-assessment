import { useCollectionAccess } from '../context/collectionAccessStore.js'

function OurCollection() {
  const { hasAccess, openModal } = useCollectionAccess()

  if (!hasAccess) {
    return (
      <main className="collection-gate">
        <section
          className="collection-gate__card"
          aria-labelledby="collection-gate-title"
        >
          <p className="collection-gate__eyebrow">READ-ONLY CATALOGUE</p>
          <h1 id="collection-gate-title" className="collection-gate__title">
            Explore Our Collection
          </h1>
          <p className="collection-gate__copy">
            Please share your name, mobile number, and email address to unlock
            our curated gifting catalogue.
          </p>
          <button
            type="button"
            className="collection-gate__cta"
            onClick={(event) => openModal(event.currentTarget)}
          >
            Access Catalogue <span aria-hidden="true">→</span>
          </button>
        </section>
      </main>
    )
  }

  return (
    <section>
      <h1>Our Collection</h1>
      <p>Discover thoughtful gifts, curated for every occasion.</p>
    </section>
  )
}

export default OurCollection

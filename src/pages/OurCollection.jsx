import { useCollectionAccess } from '../context/collectionAccessStore.js'
import CollectionPdfViewer from '../components/CollectionPdfViewer/CollectionPdfViewer.jsx'

function OurCollection() {
  const { hasAccess, isVerifying, accessExpired, openModal } =
    useCollectionAccess()

  if (isVerifying) {
    return (
      <main className="collection-gate">
        <section className="collection-gate__card" role="status" aria-live="polite">
          <span className="pdf-viewer__spinner" aria-hidden="true" />
          <p className="collection-gate__eyebrow">PLEASE WAIT</p>
          <h1 className="collection-gate__title">Preparing your catalogue...</h1>
          <p className="collection-gate__copy">
            Checking your catalogue access securely.
          </p>
        </section>
      </main>
    )
  }

  if (!hasAccess) {
    return (
      <main className="collection-gate">
        <section
          className="collection-gate__card"
          aria-labelledby="collection-gate-title"
        >
          <p className="collection-gate__eyebrow">
            {accessExpired ? 'ACCESS EXPIRED' : 'READ-ONLY CATALOGUE'}
          </p>
          <h1 id="collection-gate-title" className="collection-gate__title">
            {accessExpired
              ? 'Request Catalogue Access Again'
              : 'Explore Our Collection'}
          </h1>
          <p className="collection-gate__copy">
            {accessExpired
              ? 'Your previous catalogue access has expired. Please share your details again to reopen our curated gifting brochure.'
              : 'Please share your name, mobile number, and email address to unlock our curated gifting catalogue.'}
          </p>
          <button
            type="button"
            className="collection-gate__cta"
            onClick={(event) => openModal(event.currentTarget)}
          >
            {accessExpired ? 'Request Access Again' : 'Access Catalogue'}{' '}
            <span aria-hidden="true">→</span>
          </button>
        </section>
      </main>
    )
  }

  return <CollectionPdfViewer />
}

export default OurCollection

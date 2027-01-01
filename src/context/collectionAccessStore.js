import { createContext, useContext } from 'react'

export const CollectionAccessContext = createContext(null)

export function useCollectionAccess() {
  const ctx = useContext(CollectionAccessContext)
  if (!ctx) {
    throw new Error(
      'useCollectionAccess must be used inside a CollectionAccessProvider',
    )
  }
  return ctx
}

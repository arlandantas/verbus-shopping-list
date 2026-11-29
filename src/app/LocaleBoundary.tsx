import { Fragment, useSyncExternalStore, type ReactNode } from 'react'
import { getLocale, subscribeLocale } from '@/strings'

/** Remounts the tree on locale change so every screen re-reads `strings` (ADR-0039). */
export function LocaleBoundary({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, getLocale)
  return <Fragment key={locale}>{children}</Fragment>
}

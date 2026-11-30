import type { ReactNode } from 'react'
import './empty-state.css'

type Props = {
  illustration: ReactNode
  title: string
  hint?: string
  action?: { label: string; onClick: () => void }
}

/** Centered illustrated empty state (S-174). The illustration sits behind the text. */
export function EmptyState({ illustration, title, hint, action }: Props) {
  return (
    <section className="empty-state">
      <div className="empty-state__art" aria-hidden="true">
        {illustration}
      </div>
      <div className="empty-state__body">
        <h2 className="empty-state__title">{title}</h2>
        {hint && <p className="empty-state__hint">{hint}</p>}
        {action && (
          <button type="button" className="empty-state__action" onClick={action.onClick}>
            {action.label}
          </button>
        )}
      </div>
    </section>
  )
}

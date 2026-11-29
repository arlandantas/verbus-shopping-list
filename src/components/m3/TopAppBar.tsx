import type { ReactNode } from 'react'
import { Icon } from './Icon'
import './m3.css'

type Props = {
  title: string
  subtitle?: string
  navigation?: ReactNode
  actions?: ReactNode
  /** Turns the title into a tonal chip (avatar + chevron) that calls this; omit for plain text. */
  onTitleClick?: () => void
  /** Accessible label of the chip (required with onTitleClick). */
  titleLabel?: string
}

export function TopAppBar({
  title,
  subtitle,
  navigation,
  actions,
  onTitleClick,
  titleLabel,
}: Props) {
  return (
    <header className="m3-top-bar">
      {navigation}
      <div className="m3-top-bar__titles">
        <h1 className="m3-top-bar__title">
          {onTitleClick ? (
            <button
              type="button"
              className="m3-top-bar__chip"
              aria-haspopup="dialog"
              onClick={onTitleClick}
            >
              <span className="m3-top-bar__avatar" aria-hidden="true">
                {title.trim().charAt(0).toUpperCase()}
              </span>
              <span className="m3-top-bar__chip-name">{title}</span>
              <span className="sr-only">{titleLabel}</span>
              <Icon name="expand_more" />
            </button>
          ) : (
            title
          )}
        </h1>
        {subtitle && (
          <p className="m3-top-bar__subtitle" aria-live="polite">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="m3-top-bar__actions">{actions}</div>}
    </header>
  )
}

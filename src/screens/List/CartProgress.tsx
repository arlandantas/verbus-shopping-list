import { cartProgress } from '@/domain/cartProgress'
import { strings } from '@/strings'
import './cart-progress.css'

/** Sticky "N de M no carrinho" bar at the top of the list (S-096, ADR-0037). */
export function CartProgress({ items }: { items: readonly { status: string }[] }) {
  const { inCart, total } = cartProgress(items)
  if (total === 0) return null
  const text = inCart === total ? strings.progress.allDone : strings.progress.text(inCart, total)
  return (
    <div className="cart-progress">
      <p className="cart-progress__text" aria-live="polite">
        {text}
      </p>
      <div
        className="cart-progress__track"
        role="progressbar"
        aria-label={strings.progress.label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={inCart}
        aria-valuetext={text}
      >
        <div className="cart-progress__fill" style={{ width: `${(inCart / total) * 100}%` }} />
      </div>
    </div>
  )
}

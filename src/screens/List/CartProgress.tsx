import { Button } from '@/components/m3/Button'
import { cartProgress } from '@/domain/cartProgress'
import { strings } from '@/strings'
import './cart-progress.css'

/** Sticky summary bar at the top of the list: counter, track and Finalizar (S-096, S-163). */
export function CartProgress({
  items,
  onFinish,
  showTrack = true,
}: {
  items: readonly { status: string }[]
  onFinish?: () => void
  showTrack?: boolean
}) {
  const { inCart, total } = cartProgress(items)
  if (total === 0) return null
  const text = inCart === total ? strings.progress.allDone : strings.progress.text(inCart, total)
  return (
    <div className="cart-progress">
      <div className="cart-progress__head">
        <p className="cart-progress__text" aria-live="polite">
          {text}
        </p>
        <Button
          variant="filled"
          disabled={inCart === 0}
          aria-label={strings.progress.finishLabel}
          onClick={onFinish}
        >
          {strings.progress.finish}
        </Button>
      </div>
      {showTrack && (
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
      )}
    </div>
  )
}

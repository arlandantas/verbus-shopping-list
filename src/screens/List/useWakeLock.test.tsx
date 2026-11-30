import { act, renderHook } from '@testing-library/react'
import { useWakeLock } from './useListPrefs'

type Sentinel = { released: boolean; release: ReturnType<typeof vi.fn> }
const makeSentinel = (): Sentinel => {
  const s: Sentinel = { released: false, release: vi.fn() }
  s.release.mockImplementation(() => {
    s.released = true
    return Promise.resolve()
  })
  return s
}

let request: ReturnType<typeof vi.fn>
let sentinels: Sentinel[]
const flush = () => act(async () => {})
const setVisibility = (v: 'visible' | 'hidden') => {
  Object.defineProperty(document, 'visibilityState', { value: v, configurable: true })
  document.dispatchEvent(new Event('visibilitychange'))
}

beforeEach(() => {
  sentinels = []
  request = vi.fn(() => {
    const s = makeSentinel()
    sentinels.push(s)
    return Promise.resolve(s)
  })
  Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true })
  Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
})
afterEach(() => {
  delete (navigator as { wakeLock?: unknown }).wakeLock
  delete (document as { visibilityState?: unknown }).visibilityState
})

describe('S-160 AC4: wake lock lifecycle', () => {
  it('requests a screen lock when on, none when off', async () => {
    renderHook(() => useWakeLock(false))
    await flush()
    expect(request).not.toHaveBeenCalled()
    renderHook(() => useWakeLock(true))
    await flush()
    expect(request).toHaveBeenCalledWith('screen')
  })

  it('re-requests after the tab returns to visible (lock auto-released while hidden)', async () => {
    renderHook(() => useWakeLock(true))
    await flush()
    expect(request).toHaveBeenCalledTimes(1)
    sentinels[0]!.released = true
    setVisibility('hidden')
    setVisibility('visible')
    await flush()
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('does not request again while a lock is still held (no leak)', async () => {
    renderHook(() => useWakeLock(true))
    await flush()
    setVisibility('visible')
    await flush()
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('releases the lock when the switch goes off', async () => {
    const { rerender } = renderHook(({ on }) => useWakeLock(on), { initialProps: { on: true } })
    await flush()
    rerender({ on: false })
    await flush()
    expect(sentinels[0]!.release).toHaveBeenCalledTimes(1)
  })

  it('releases the lock on unmount and ignores later visibility changes', async () => {
    const { unmount } = renderHook(() => useWakeLock(true))
    await flush()
    unmount()
    setVisibility('visible')
    await flush()
    expect(sentinels[0]!.release).toHaveBeenCalledTimes(1)
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('releases a lock that resolves after unmount', async () => {
    let resolve!: (s: Sentinel) => void
    request.mockImplementationOnce(() => new Promise<Sentinel>((r) => (resolve = r)))
    const { unmount } = renderHook(() => useWakeLock(true))
    unmount()
    const s = makeSentinel()
    resolve(s)
    await flush()
    expect(s.release).toHaveBeenCalledTimes(1)
  })

  it('a rejected request causes no unhandled rejection', async () => {
    const unhandled = vi.fn()
    process.on('unhandledRejection', unhandled)
    request.mockImplementationOnce(() => Promise.reject(new Error('denied')))
    renderHook(() => useWakeLock(true))
    await flush()
    await new Promise((r) => setTimeout(r, 0))
    process.off('unhandledRejection', unhandled)
    expect(unhandled).not.toHaveBeenCalled()
  })

  it('unsupported: no wakeLock in navigator makes the hook a no-op', async () => {
    delete (navigator as { wakeLock?: unknown }).wakeLock
    expect('wakeLock' in navigator).toBe(false)
    expect(() => renderHook(() => useWakeLock(true))).not.toThrow()
  })
})

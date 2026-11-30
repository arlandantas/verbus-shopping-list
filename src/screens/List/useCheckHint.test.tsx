import '@testing-library/jest-dom/vitest'
import { act, renderHook } from '@testing-library/react'
import type { Item } from '@/data/converters'
import { useCheckHint } from './useCheckHint'

const purchases = vi.hoisted(() => ({ value: [] as unknown[] | null }))
vi.mock('@/hooks/useHistory', () => ({ usePurchases: () => purchases.value }))

const KEY = 'verbus.ui.checkHintSeen'
const item = (status: 'pending' | 'bought') => ({ id: 'i', status }) as Item

beforeEach(() => {
  window.localStorage.clear()
  purchases.value = []
})

describe('S-164 AC1/AC2: first check opens the hint once per device', () => {
  it('opens on the first check; closing stores the flag; a later check stays closed', () => {
    const { result, rerender } = renderHook(() => useCheckHint('f1', [item('pending')]))
    expect(result.current.open).toBe(false)
    act(() => result.current.onChecked())
    expect(result.current.open).toBe(true)
    act(() => result.current.close())
    expect(result.current.open).toBe(false)
    expect(window.localStorage.getItem(KEY)).toBe('true')
    rerender()
    act(() => result.current.onChecked())
    expect(result.current.open).toBe(false)
  })

  it('a stored flag (reload) never opens', () => {
    window.localStorage.setItem(KEY, 'true')
    const { result } = renderHook(() => useCheckHint('f1', [item('pending')]))
    act(() => result.current.onChecked())
    expect(result.current.open).toBe(false)
  })

  it('waits for the purchases snapshot before deciding', () => {
    purchases.value = null
    const { result, rerender } = renderHook(() => useCheckHint('f1', [item('pending')]))
    act(() => result.current.onChecked())
    expect(result.current.open).toBe(false)
    purchases.value = []
    rerender()
    expect(result.current.open).toBe(true)
  })
})

describe('S-164 AC3: devices already in use are born as seen', () => {
  it('a list with a checked item never shows it and stores the flag', () => {
    const { result } = renderHook(() => useCheckHint('f1', [item('bought'), item('pending')]))
    act(() => result.current.onChecked())
    expect(result.current.open).toBe(false)
    expect(window.localStorage.getItem(KEY)).toBe('true')
  })

  it('a group with history never shows it and stores the flag', () => {
    purchases.value = [{ id: 'p1' }]
    const { result } = renderHook(() => useCheckHint('f1', [item('pending')]))
    act(() => result.current.onChecked())
    expect(result.current.open).toBe(false)
    expect(window.localStorage.getItem(KEY)).toBe('true')
  })
})

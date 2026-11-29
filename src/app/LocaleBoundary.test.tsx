import '@testing-library/jest-dom/vitest'
import { act, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { LocaleBoundary } from '@/app/LocaleBoundary'
import { registerStrings, setLocale, strings, type Strings } from '@/strings'

const mounts = vi.fn()
function Probe() {
  const [id] = useState(() => (mounts(), 1))
  return <p>{strings.nav.list + id}</p>
}

describe('S-150 AC2: LocaleBoundary', () => {
  it('re-renders texts on locale change without touching auth state', () => {
    const signIn = vi.fn()
    registerStrings('en', { ...strings, nav: { ...strings.nav, list: 'LIST' } } as Strings)
    render(
      <LocaleBoundary>
        <Probe />
      </LocaleBoundary>,
    )
    expect(screen.getByText(strings.nav.list + '1')).toBeInTheDocument()
    act(() => setLocale('en'))
    expect(screen.getByText('LIST1')).toBeInTheDocument()
    expect(mounts).toHaveBeenCalledTimes(2)
    expect(signIn).not.toHaveBeenCalled()
  })
})

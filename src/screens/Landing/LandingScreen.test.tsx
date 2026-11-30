import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LocaleBoundary } from '@/app/LocaleBoundary'
import { setLocale, strings } from '@/strings'
import { landing as enLanding } from '@/strings/en/landing'
import { landing as ptLanding } from '@/strings/landing'
import { LandingScreen } from './LandingScreen'
import { parseInvite } from './parseInvite'

const t = strings.landing

function Where() {
  return <p>at:{useLocation().pathname}</p>
}

function setup() {
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<LandingScreen />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('parseInvite', () => {
  it('accepts a bare code in any case, with separators', () => {
    expect(parseInvite(' abcd-2345 ')).toBe('ABCD2345')
  })
  it('extracts the code from a pasted link', () => {
    expect(parseInvite('https://nossocarrinho.web.app/convite/ABCD2345')).toBe('ABCD2345')
  })
  it('rejects garbage and codes with forbidden characters', () => {
    expect(parseInvite('oi')).toBeNull()
    expect(parseInvite('ABCD0O1I')).toBeNull()
  })
})

describe('LandingScreen', () => {
  it('S-109 AC1: shows the intro text without mentioning Não pode faltar', () => {
    setup()
    const lead = screen.getByText(t.heroSubtitle)
    expect(lead.textContent).toMatch(/sem internet/i)
    expect(lead.textContent).not.toMatch(/não pode faltar/i)
  })

  it('S-176 AC2: 6 cards, 3 steps, per-group features headings, no old groups card', () => {
    setup()
    expect(t.features).toHaveLength(6)
    expect(t.steps).toHaveLength(3)
    for (const title of [
      'Cole sua lista',
      'Despensa do que não pode faltar',
      'Você escolhe as funções do grupo',
      'Histórico e preços, se quiser',
    ])
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Vários grupos e categorias' })).toBeNull()
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(t.features.length)
  })

  it('S-176 AC3: hero note and step 1 text are on screen', () => {
    setup()
    expect(screen.getByText(t.heroNote)).toBeInTheDocument()
    expect(screen.getByText(t.steps[1]!.text)).toBeInTheDocument()
    expect(t.heroNote).toBe('Sem cartão, sem anúncios. Cada grupo liga só o que usa.')
  })

  it('S-119 AC2: footer credits the developer with a safe external link', () => {
    setup()
    const link = screen.getByRole('link', { name: t.developerName })
    expect(link).toHaveAttribute('href', t.developerUrl)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
    expect(link.closest('footer')).toHaveTextContent(t.developedBy)
  })

  it('primary CTA goes to /entrar', () => {
    setup()
    fireEvent.click(screen.getAllByRole('button', { name: t.createAccount })[0])
    expect(screen.getByText('at:/entrar')).toBeInTheDocument()
  })

  it('secondary CTA reveals the invite form and navigates to the invite', () => {
    setup()
    expect(screen.queryByLabelText(t.inviteLabel)).toBeNull()
    fireEvent.click(screen.getAllByRole('button', { name: t.haveInvite })[0])
    fireEvent.change(screen.getByLabelText(t.inviteLabel), { target: { value: 'abcd2345' } })
    fireEvent.click(screen.getByRole('button', { name: t.inviteContinue }))
    expect(screen.getByText('at:/convite/ABCD2345')).toBeInTheDocument()
  })

  it('shows an error for an invalid invite and stays on the page', () => {
    setup()
    fireEvent.click(screen.getAllByRole('button', { name: t.haveInvite })[0])
    fireEvent.change(screen.getByLabelText(t.inviteLabel), { target: { value: 'xx' } })
    fireEvent.click(screen.getByRole('button', { name: t.inviteContinue }))
    expect(screen.getByText(t.inviteInvalid)).toBeInTheDocument()
  })

  it('S-121 AC1: footer invite CTA opens the same form and focuses its field', () => {
    setup()
    const buttons = screen.getAllByRole('button', { name: t.haveInvite })
    fireEvent.click(buttons[buttons.length - 1])
    expect(screen.getByLabelText(t.inviteLabel)).toHaveFocus()
  })
})

describe('LandingScreen signed in', () => {
  const setupIn = (user: { name?: string }) =>
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<LandingScreen user={user} />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>,
    )

  it('S-145 AC2: greets by name, one Abrir minha lista CTA, no sign-up/invite/Entrar', () => {
    setupIn({ name: 'Ana' })
    expect(screen.getByText('Olá, Ana')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: t.createAccount })).toBeNull()
    expect(screen.queryByRole('button', { name: t.haveInvite })).toBeNull()
    expect(screen.queryByRole('button', { name: t.signIn })).toBeNull()
    expect(screen.getAllByRole('button', { name: t.openList })).toHaveLength(2)
  })

  it('S-145 AC2: without a name the greeting is "Olá!"; CTA goes to /lista', () => {
    setupIn({})
    expect(screen.getByText('Olá!')).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: t.openList })[0]!)
    expect(screen.getByText('at:/lista')).toBeInTheDocument()
  })
})

describe('LandingScreen language picker (S-177)', () => {
  afterEach(() => {
    localStorage.clear()
    setLocale('pt-BR')
    vi.restoreAllMocks()
  })

  function setupBoundary(user?: { name?: string }) {
    render(
      <MemoryRouter initialEntries={['/']}>
        <LocaleBoundary>
          <LandingScreen user={user} />
        </LocaleBoundary>
      </MemoryRouter>,
    )
  }

  it('S-177 AC1: visitor has a language combobox with 4 options and keeps Entrar', () => {
    setupBoundary()
    const box = screen.getByRole('combobox', { name: 'Idioma' })
    const names = Array.from((box as HTMLSelectElement).options).map((o) => o.textContent)
    expect(names).toEqual(['Automático', 'Português (Brasil)', 'English', 'Español'])
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeInTheDocument()
  })

  it('S-177 AC2: choosing English swaps the UI and caches the choice', () => {
    setupBoundary()
    fireEvent.change(screen.getByRole('combobox', { name: 'Idioma' }), { target: { value: 'en' } })
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(enLanding.heroTitle)
    expect(localStorage.getItem('ns-locale')).toBe('en')
  })

  it('S-177 AC3: Automático clears the cache and follows the browser', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['pt-BR'])
    localStorage.setItem('ns-locale', 'en')
    setLocale('en')
    setupBoundary()
    const box = screen.getByRole('combobox', { name: 'Language' })
    expect((box as HTMLSelectElement).value).toBe('en')
    fireEvent.change(box, { target: { value: '' } })
    expect(localStorage.getItem('ns-locale')).toBeNull()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(ptLanding.heroTitle)
  })

  it('S-177 AC4: signed-in user has no language combobox', () => {
    setupBoundary({ name: 'Ana' })
    expect(screen.queryByRole('combobox')).toBeNull()
  })
})

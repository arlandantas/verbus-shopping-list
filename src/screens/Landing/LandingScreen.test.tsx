import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { strings } from '@/strings/pt-BR'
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

  it('S-119 AC1: lists the latest features (paste list, groups, pantry)', () => {
    setup()
    for (const title of [
      'Cole sua lista',
      'Vários grupos e categorias',
      'Despensa do que não pode faltar',
    ])
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(t.features.length)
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

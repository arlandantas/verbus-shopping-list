import { setLocale } from '@/strings'

beforeEach(() => {
  if (typeof window !== 'undefined')
    vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue(['pt-BR'])
  setLocale('pt-BR')
})

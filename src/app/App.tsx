import { BrowserRouter } from 'react-router'
import { AuthProvider } from '@/app/AuthProvider'
import { LocaleBoundary } from '@/app/LocaleBoundary'
import { AppRoutes } from '@/app/routes'
import { WriteErrorNotice } from '@/components/WriteErrorNotice'
import { UpdatePrompt } from '@/components/UpdatePrompt'
import { OfflineBadge } from '@/components/OfflineBadge'

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
        <LocaleBoundary>
          <AppRoutes />
          <OfflineBadge />
          <WriteErrorNotice />
          <UpdatePrompt />
        </LocaleBoundary>
      </AuthProvider>
    </BrowserRouter>
  )
}

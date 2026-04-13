import React from 'react'

import { AppHeader } from '@/components/frontend/AppHeader'
import { requireAuth } from '@/lib/server-auth'

export default async function AppShellLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAuth()

  return (
    <div className="fe-app">
      <AppHeader session={session} />
      <main className="fe-main">{children}</main>
    </div>
  )
}

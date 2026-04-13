import { redirect } from 'next/navigation'
import { Suspense } from 'react'

import { LoginForm } from '@/components/frontend/LoginForm'
import { getAuthSession } from '@/lib/server-auth'

export default async function LoginPage() {
  const { user } = await getAuthSession()
  if (user) {
    redirect('/')
  }

  return (
    <div className="fe-login-wrap">
      <Suspense fallback={<p className="fe-muted fe-login-fallback">Cargando…</p>}>
        <LoginForm />
      </Suspense>
    </div>
  )
}

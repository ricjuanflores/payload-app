'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function LogoutButton() {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function handleLogout() {
    setPending(true)
    try {
      await fetch('/api/users/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      })
      router.push('/login')
      router.refresh()
    } finally {
      setPending(false)
    }
  }

  return (
    <button type="button" className="fe-btn fe-btn--ghost" onClick={handleLogout} disabled={pending}>
      {pending ? '…' : 'Salir'}
    </button>
  )
}

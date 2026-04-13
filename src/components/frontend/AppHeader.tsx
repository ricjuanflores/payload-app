import Link from 'next/link'

import type { ModuleKey } from '@/lib/module-keys'
import { canReadModule, type AuthSession } from '@/lib/server-auth'

import { LogoutButton } from './LogoutButton'

const modules: { href: string; label: string; key: ModuleKey }[] = [
  { href: '/ventas', label: 'Ventas', key: 'ventas' },
  { href: '/cobranzas', label: 'Cobranzas', key: 'cobranzas' },
  { href: '/inventario', label: 'Inventario', key: 'inventario' },
]

export function AppHeader({ session }: { session: AuthSession }) {
  const { user } = session
  if (!user) return null

  return (
    <header className="fe-header">
      <Link href="/" className="fe-brand">
        Panel
      </Link>
      <nav className="fe-nav" aria-label="Módulos">
        <Link href="/">Inicio</Link>
        {modules.map((m) =>
          canReadModule(session, m.key) ? (
            <Link key={m.href} href={m.href}>
              {m.label}
            </Link>
          ) : null,
        )}
      </nav>
      <div className="fe-user">
        <span className="fe-user-email" title={user.email}>
          {user.email}
        </span>
        <LogoutButton />
      </div>
    </header>
  )
}

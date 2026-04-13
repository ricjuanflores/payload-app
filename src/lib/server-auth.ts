import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'

import type { Permission, User } from '@/payload-types'
import config from '@payload-config'

import type { ModuleKey } from './module-keys'

export type AuthSession = {
  user: User | null
  /** Documento de permisos; null si es admin o no existe doc. */
  permissions: Permission | null
}

async function getPayloadClient() {
  return getPayload({ config })
}

/** Sesión actual (cookies) + documento Permissions del usuario (si aplica). */
export async function getAuthSession(): Promise<AuthSession> {
  const headers = await getHeaders()
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers })

  if (!user) {
    return { user: null, permissions: null }
  }

  if (user.role === 'admin') {
    return { user: user as User, permissions: null }
  }

  const res = await payload.find({
    collection: 'permissions',
    where: { user: { equals: user.id } },
    depth: 0,
    limit: 1,
    user: user as User,
    overrideAccess: false,
  })

  const permissions = (res.docs[0] as Permission | undefined) ?? null
  return { user: user as User, permissions }
}

export function canReadModule(session: AuthSession, module: ModuleKey): boolean {
  const { user, permissions } = session
  if (!user) return false
  if (user.role === 'admin') return true
  return Boolean(permissions?.[module]?.canRead)
}

export function canCreateModule(session: AuthSession, module: ModuleKey): boolean {
  const { user, permissions } = session
  if (!user) return false
  if (user.role === 'admin') return true
  return Boolean(permissions?.[module]?.canCreate)
}

export function canUpdateModule(session: AuthSession, module: ModuleKey): boolean {
  const { user, permissions } = session
  if (!user) return false
  if (user.role === 'admin') return true
  return Boolean(permissions?.[module]?.canUpdate)
}

export function canDeleteModule(session: AuthSession, module: ModuleKey): boolean {
  const { user, permissions } = session
  if (!user) return false
  if (user.role === 'admin') return true
  return Boolean(permissions?.[module]?.canDelete)
}

export async function requireAuth(): Promise<AuthSession & { user: User }> {
  const session = await getAuthSession()
  if (!session.user) {
    redirect('/login')
  }
  return session as AuthSession & { user: User }
}

export async function requireModuleRead(module: ModuleKey): Promise<AuthSession> {
  const session = await requireAuth()
  if (!canReadModule(session, module)) {
    redirect('/unauthorized')
  }
  return session
}

import type { PayloadRequest } from 'payload'

/** Módulos de negocio alineados con PROBLEM.md */
export type ModuleKey = 'cobranzas' | 'ventas' | 'inventario'

export type ModuleOperation = 'read' | 'create' | 'update' | 'delete'

const opToFlag: Record<ModuleOperation, string> = {
  read: 'canRead',
  create: 'canCreate',
  update: 'canUpdate',
  delete: 'canDelete',
}

export function isAdmin(user: { role?: string } | null | undefined): boolean {
  return user?.role === 'admin'
}

type ModuleFlags = {
  canRead?: boolean
  canCreate?: boolean
  canUpdate?: boolean
  canDelete?: boolean
}

type PermissionsDoc = {
  id?: string | number
  cobranzas?: ModuleFlags
  ventas?: ModuleFlags
  inventario?: ModuleFlags
}

export async function getPermissionsDoc(
  req: PayloadRequest,
  userId: string | number,
): Promise<PermissionsDoc | null> {
  const result = await req.payload.find({
    collection: 'permissions',
    where: { user: { equals: userId } },
    limit: 1,
    depth: 0,
  })
  return (result.docs[0] as PermissionsDoc | undefined) ?? null
}

export async function hasModulePermission(
  req: PayloadRequest,
  module: ModuleKey,
  operation: ModuleOperation,
): Promise<boolean> {
  const user = req.user
  if (!user?.id) return false
  if (isAdmin(user)) return true
  if (user.role !== 'user') return false

  const doc = await getPermissionsDoc(req, user.id)
  if (!doc) return false

  const flags = doc[module]
  if (!flags) return false

  const key = opToFlag[operation] as keyof ModuleFlags
  return Boolean(flags[key])
}

/** Listado del admin del módulo: requiere al menos lectura del módulo (o ser admin). */
export async function canAccessModuleAdmin(
  req: PayloadRequest,
  module: ModuleKey,
): Promise<boolean> {
  const user = req.user
  if (!user) return false
  if (isAdmin(user)) return true
  return hasModulePermission(req, module, 'read')
}

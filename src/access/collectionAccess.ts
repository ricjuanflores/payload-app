import type { CollectionConfig } from 'payload'

import type { ModuleKey } from './moduleAccess'
import { canAccessModuleAdmin, hasModulePermission } from './moduleAccess'

/** Access reutilizable para colecciones de un módulo (cobranzas, ventas, inventario). */
export function moduleCollectionAccess(module: ModuleKey): NonNullable<CollectionConfig['access']> {
  return {
    admin: async ({ req }) => canAccessModuleAdmin(req, module),
    create: async ({ req }) => hasModulePermission(req, module, 'create'),
    delete: async ({ req }) => hasModulePermission(req, module, 'delete'),
    read: async ({ req }) => hasModulePermission(req, module, 'read'),
    update: async ({ req }) => hasModulePermission(req, module, 'update'),
  }
}

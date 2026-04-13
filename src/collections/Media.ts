import type { CollectionConfig } from 'payload'

import { hasModulePermission, isAdmin } from '../access/moduleAccess'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Contenido',
  },
  access: {
    admin: async ({ req }) => {
      if (!req.user) return false
      if (isAdmin(req.user)) return true
      return (
        (await hasModulePermission(req, 'inventario', 'read')) ||
        (await hasModulePermission(req, 'inventario', 'create')) ||
        (await hasModulePermission(req, 'inventario', 'update'))
      )
    },
    read: async ({ req, isReadingStaticFile }) => {
      if (isReadingStaticFile) return true
      if (!req.user) return false
      if (isAdmin(req.user)) return true
      return hasModulePermission(req, 'inventario', 'read')
    },
    create: async ({ req }) => {
      if (!req.user) return false
      if (isAdmin(req.user)) return true
      const canCreate = await hasModulePermission(req, 'inventario', 'create')
      const canUpdate = await hasModulePermission(req, 'inventario', 'update')
      return canCreate || canUpdate
    },
    update: async ({ req }) => {
      if (!req.user) return false
      if (isAdmin(req.user)) return true
      return hasModulePermission(req, 'inventario', 'update')
    },
    delete: async ({ req }) => {
      if (!req.user) return false
      if (isAdmin(req.user)) return true
      return hasModulePermission(req, 'inventario', 'delete')
    },
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: true,
}

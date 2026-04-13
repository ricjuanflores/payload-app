import type { CollectionConfig } from 'payload'

import { isAdmin } from '../access/moduleAccess'

const moduleCrudFields = [
  { name: 'canRead', type: 'checkbox' as const, defaultValue: false, label: 'Leer' },
  { name: 'canCreate', type: 'checkbox' as const, defaultValue: false, label: 'Crear' },
  { name: 'canUpdate', type: 'checkbox' as const, defaultValue: false, label: 'Actualizar' },
  { name: 'canDelete', type: 'checkbox' as const, defaultValue: false, label: 'Eliminar' },
]

export const Permissions: CollectionConfig = {
  slug: 'permissions',
  admin: {
    useAsTitle: 'user',
    group: 'Acceso',
    description: 'Permisos por módulo (CRUD) para cada usuario. Solo administradores gestionan esta colección.',
    hidden: ({ user }) => user?.role !== 'admin',
  },
  access: {
    admin: async ({ req }) => !!req.user && isAdmin(req.user),
    read: async ({ req }) => {
      if (!req.user?.id) return false
      if (isAdmin(req.user)) return true
      return { user: { equals: req.user.id } }
    },
    create: async ({ req }) => !!req.user && isAdmin(req.user),
    update: async ({ req }) => !!req.user && isAdmin(req.user),
    delete: async ({ req }) => !!req.user && isAdmin(req.user),
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      unique: true,
      label: 'Usuario',
    },
    {
      name: 'cobranzas',
      type: 'group',
      label: 'Cobranzas',
      fields: moduleCrudFields,
    },
    {
      name: 'ventas',
      type: 'group',
      label: 'Ventas',
      fields: moduleCrudFields,
    },
    {
      name: 'inventario',
      type: 'group',
      label: 'Inventario',
      fields: moduleCrudFields,
    },
  ],
}

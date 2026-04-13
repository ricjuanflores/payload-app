import type { CollectionConfig } from 'payload'

import { isAdmin } from '../access/moduleAccess'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    description: 'Solo administradores gestionan usuarios desde el panel.',
    hidden: ({ user }) => user?.role !== 'admin',
  },
  auth: true,
  access: {
    /**
     * En la colección de auth, `access.admin` define si el usuario puede usar el panel admin de Payload en general.
     * Debe ser true para admin y user; el acceso a cada módulo lo siguen marcando las demás colecciones.
     */
    admin: ({ req }) => {
      const u = req.user
      if (!u) return false
      if (isAdmin(u)) return true
      if (u.role === 'user') return true
      // Usuarios creados antes de existir el campo `role` en el esquema
      if (u.role == null) return true
      return false
    },
    read: async ({ req }) => {
      if (!req.user?.id) return false
      if (isAdmin(req.user)) return true
      return { id: { equals: req.user.id } }
    },
    create: async ({ req }) => {
      const { totalDocs } = await req.payload.count({
        collection: 'users',
        overrideAccess: true,
        where: {},
      })
      if (totalDocs === 0) return true
      return !!req.user && isAdmin(req.user)
    },
    update: async ({ req }) => {
      if (!req.user?.id) return false
      if (isAdmin(req.user)) return true
      return { id: { equals: req.user.id } }
    },
    delete: async ({ req }) => !!req.user && isAdmin(req.user),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Nombre',
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'user',
      label: 'Rol',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'User', value: 'user' },
      ],
      access: {
        create: async ({ req }) => {
          const { totalDocs } = await req.payload.count({
            collection: 'users',
            overrideAccess: true,
            where: {},
          })
          if (totalDocs === 0) return true
          return !!req.user && isAdmin(req.user)
        },
        read: () => true,
        update: ({ req }) => !!req.user && isAdmin(req.user),
      },
    },
  ],
}

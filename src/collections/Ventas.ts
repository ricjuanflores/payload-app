import type { CollectionConfig } from 'payload'

import { moduleCollectionAccess } from '../access/collectionAccess'

/** Registro mínimo del módulo Ventas (extensible). Los permisos se evalúan con el mismo patrón que inventario. */
export const Ventas: CollectionConfig = {
  slug: 'ventas',
  admin: {
    useAsTitle: 'title',
    group: 'Módulos',
  },
  access: moduleCollectionAccess('ventas'),
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Título',
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Notas',
    },
  ],
}

import type { CollectionConfig } from 'payload'

import { moduleCollectionAccess } from '../access/collectionAccess'

/** Registro mínimo del módulo Cobranzas (extensible). */
export const Cobranzas: CollectionConfig = {
  slug: 'cobranzas',
  admin: {
    useAsTitle: 'title',
    group: 'Módulos',
  },
  access: moduleCollectionAccess('cobranzas'),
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

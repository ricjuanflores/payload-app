import { InventorySection } from '@/components/frontend/InventorySection'
import {
  canCreateModule,
  canDeleteModule,
  canUpdateModule,
  requireModuleRead,
} from '@/lib/server-auth'

export default async function InventarioPage() {
  const session = await requireModuleRead('inventario')

  return (
    <InventorySection
      canCreate={canCreateModule(session, 'inventario')}
      canUpdate={canUpdateModule(session, 'inventario')}
      canDelete={canDeleteModule(session, 'inventario')}
    />
  )
}

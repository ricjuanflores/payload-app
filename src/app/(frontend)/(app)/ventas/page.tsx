import { requireModuleRead } from '@/lib/server-auth'

export default async function VentasPage() {
  await requireModuleRead('ventas')

  return (
    <div className="fe-panel">
      <h1 className="fe-heading">Ventas</h1>
      <p className="fe-muted">Módulo de ventas. Amplía aquí listados o formularios según tu negocio.</p>
    </div>
  )
}

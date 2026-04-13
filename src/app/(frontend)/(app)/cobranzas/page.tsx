import { requireModuleRead } from '@/lib/server-auth'

export default async function CobranzasPage() {
  await requireModuleRead('cobranzas')

  return (
    <div className="fe-panel">
      <h1 className="fe-heading">Cobranzas</h1>
      <p className="fe-muted">Módulo de cobranzas. Amplía aquí listados o formularios según tu negocio.</p>
    </div>
  )
}

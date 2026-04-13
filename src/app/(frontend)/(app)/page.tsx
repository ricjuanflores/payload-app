import { requireAuth } from '@/lib/server-auth'

export default async function DashboardPage() {
  const { user } = await requireAuth()

  return (
    <div className="fe-panel">
      <h1 className="fe-heading">Inicio</h1>
      <p className="fe-muted">
        Sesión activa como <strong>{user.email}</strong> ({user.role === 'admin' ? 'Administrador' : 'Usuario'}).
      </p>
      <p className="fe-muted">Usa el menú para ir a Ventas, Cobranzas o Inventario según tus permisos.</p>
    </div>
  )
}

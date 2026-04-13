import Link from 'next/link'

export default function UnauthorizedPage() {
  return (
    <div className="fe-panel fe-center">
      <h1 className="fe-heading">No autorizado</h1>
      <p className="fe-muted">No tienes permiso para ver este recurso.</p>
      <Link className="fe-btn fe-btn--primary" href="/">
        Volver al inicio
      </Link>
    </div>
  )
}

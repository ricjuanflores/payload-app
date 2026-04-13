'use client'

import type { InventoryItem, Media } from '@/payload-types'
import { useCallback, useEffect, useState } from 'react'

type ListResponse = {
  docs: InventoryItem[]
  totalDocs: number
  limit: number
  totalPages: number
  page?: number
  hasNextPage?: boolean
  hasPrevPage?: boolean
}

const PAGE_SIZE = 10

type Props = {
  canCreate: boolean
  canUpdate: boolean
  canDelete: boolean
}

/** Imágenes ya guardadas en el ítem (se pueden quitar individualmente). */
type AttachedImage = {
  id: string
  url: string | null
  alt: string
}

function imagesToAttachments(images: InventoryItem['images'] | null | undefined): AttachedImage[] {
  if (!images?.length) return []
  return images.map((img) => {
    if (typeof img === 'string') {
      return { id: img, url: null, alt: '' }
    }
    const m = img as Media
    return {
      id: m.id,
      url: m.url ?? null,
      alt: m.alt ?? '',
    }
  })
}

export function InventorySection({ canCreate, canUpdate, canDelete }: Props) {
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ListResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [editLoading, setEditLoading] = useState(false)

  const [editing, setEditing] = useState<InventoryItem | null>(null)
  const [creating, setCreating] = useState(false)

  const [name, setName] = useState('')
  const [sku, setSku] = useState('')
  const [price, setPrice] = useState('0')
  const [stock, setStock] = useState('0')
  const [description, setDescription] = useState('')
  const [files, setFiles] = useState<FileList | null>(null)
  /** En edición: IDs de media que se mantienen (el usuario puede quitar antes de guardar). */
  const [attachedImages, setAttachedImages] = useState<AttachedImage[]>([])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const qs = new URLSearchParams({
        limit: String(PAGE_SIZE),
        page: String(page),
        depth: '1',
        sort: '-updatedAt',
      })
      const res = await fetch(`/api/inventory-items?${qs}`, {
        credentials: 'include',
      })
      if (res.status === 401 || res.status === 403) {
        window.location.href = '/unauthorized'
        return
      }
      if (!res.ok) {
        setError('No se pudo cargar el inventario')
        return
      }
      const json = (await res.json()) as ListResponse
      setData(json)
    } catch {
      setError('Error de red')
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    void load()
  }, [load])

  function resetForm() {
    setName('')
    setSku('')
    setPrice('0')
    setStock('0')
    setDescription('')
    setFiles(null)
    setFormError(null)
    setEditing(null)
    setCreating(false)
    setAttachedImages([])
    setEditLoading(false)
  }

  function startCreate() {
    resetForm()
    setCreating(true)
  }

  async function startEdit(item: InventoryItem) {
    setCreating(false)
    setFiles(null)
    setFormError(null)
    setEditLoading(true)
    try {
      const res = await fetch(`/api/inventory-items/${item.id}?depth=2`, {
        credentials: 'include',
      })
      if (!res.ok) {
        setFormError('No se pudo cargar el ítem para editar')
        return
      }
      const body = (await res.json()) as { doc?: InventoryItem }
      const doc = body.doc ?? (body as unknown as InventoryItem)
      setEditing(doc)
      setName(doc.name)
      setSku(doc.sku)
      setPrice(String(doc.price))
      setStock(String(doc.stock))
      setDescription(doc.description ?? '')
      setAttachedImages(imagesToAttachments(doc.images))
    } finally {
      setEditLoading(false)
    }
  }

  function removeAttachedImage(id: string) {
    setAttachedImages((prev) => prev.filter((a) => a.id !== id))
  }

  async function uploadMedia(file: File): Promise<string> {
    const alt = (file.name && file.name.trim()) || 'Imagen de producto'
    const fd = new FormData()
    fd.append('file', file)
    // REST multipart de Payload: metadatos van en _payload (JSON), no como campos sueltos
    fd.append('_payload', JSON.stringify({ alt }))
    const res = await fetch('/api/media', {
      method: 'POST',
      body: fd,
      credentials: 'include',
    })
    if (!res.ok) {
      throw new Error('Fallo al subir imagen')
    }
    const json = (await res.json()) as { doc?: Media } | Media
    const doc = 'doc' in json && json.doc ? json.doc : (json as Media)
    return doc.id
  }

  async function submitCreate(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    try {
      const imageIds: string[] = []
      if (files?.length) {
        for (let i = 0; i < files.length; i++) {
          const id = await uploadMedia(files[i])
          imageIds.push(id)
        }
      }
      const res = await fetch('/api/inventory-items', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          sku,
          price: Number(price),
          stock: Number(stock),
          description: description || undefined,
          ...(imageIds.length ? { images: imageIds } : {}),
        }),
      })
      if (res.status === 401 || res.status === 403) {
        window.location.href = '/unauthorized'
        return
      }
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { message?: string; errors?: unknown }
        setFormError(typeof err.message === 'string' ? err.message : 'No se pudo crear')
        return
      }
      resetForm()
      setPage(1)
      await load()
    } catch {
      setFormError('Error al guardar')
    }
  }

  async function submitEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editing) return
    setFormError(null)
    try {
      const newIds: string[] = []
      if (files?.length) {
        for (let i = 0; i < files.length; i++) {
          const id = await uploadMedia(files[i])
          newIds.push(id)
        }
      }
      const keptIds = attachedImages.map((a) => a.id)
      const images = [...keptIds, ...newIds]

      const res = await fetch(`/api/inventory-items/${editing.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          sku,
          price: Number(price),
          stock: Number(stock),
          description: description || undefined,
          images,
        }),
      })
      if (res.status === 401 || res.status === 403) {
        window.location.href = '/unauthorized'
        return
      }
      if (!res.ok) {
        setFormError('No se pudo actualizar')
        return
      }
      resetForm()
      await load()
    } catch {
      setFormError('Error al guardar')
    }
  }

  async function remove(id: string) {
    if (!canDelete || !confirm('¿Eliminar este ítem?')) return
    const res = await fetch(`/api/inventory-items/${id}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.status === 401 || res.status === 403) {
      window.location.href = '/unauthorized'
      return
    }
    if (!res.ok) {
      setError('No se pudo eliminar')
      return
    }
    await load()
  }

  const showForm = creating || editing

  return (
    <div className="fe-panel">
      <div className="fe-toolbar">
        <h1 className="fe-heading">Inventario</h1>
        {canCreate && !showForm ? (
          <button type="button" className="fe-btn fe-btn--primary" onClick={startCreate}>
            Nuevo ítem
          </button>
        ) : null}
      </div>

      {loading && <p className="fe-muted">Cargando…</p>}
      {error && <p className="fe-error">{error}</p>}

      {!loading && data && (
        <>
          <div className="fe-table-wrap">
            <table className="fe-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>SKU</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data.docs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="fe-muted">
                      Sin ítems
                    </td>
                  </tr>
                ) : (
                  data.docs.map((row) => (
                    <tr key={row.id}>
                      <td>{row.name}</td>
                      <td>{row.sku}</td>
                      <td>{row.price}</td>
                      <td>{row.stock}</td>
                      <td className="fe-actions">
                        {canUpdate ? (
                          <button
                            type="button"
                            className="fe-btn fe-btn--small"
                            onClick={() => {
                              void startEdit(row)
                            }}
                          >
                            Editar
                          </button>
                        ) : null}
                        {canDelete ? (
                          <button type="button" className="fe-btn fe-btn--small fe-btn--danger" onClick={() => remove(row.id)}>
                            Eliminar
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {data.totalPages > 1 ? (
            <div className="fe-pagination">
              <button
                type="button"
                className="fe-btn fe-btn--ghost"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Anterior
              </button>
              <span className="fe-muted">
                Página {page} de {data.totalPages} ({data.totalDocs} ítems)
              </span>
              <button
                type="button"
                className="fe-btn fe-btn--ghost"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Siguiente
              </button>
            </div>
          ) : null}
        </>
      )}

      {showForm ? (
        <form
          className="fe-card fe-form-block"
          onSubmit={editing ? submitEdit : submitCreate}
        >
          <h2 className="fe-subheading">{editing ? 'Editar ítem' : 'Nuevo ítem'}</h2>
          {editLoading ? <p className="fe-muted">Cargando datos del ítem…</p> : null}
          {formError ? <p className="fe-error">{formError}</p> : null}
          <label className="fe-label">
            Nombre
            <input className="fe-input" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="fe-label">
            SKU
            <input className="fe-input" value={sku} onChange={(e) => setSku(e.target.value)} required disabled={!!editing} />
          </label>
          <label className="fe-label">
            Precio
            <input
              className="fe-input"
              type="number"
              min={0}
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </label>
          <label className="fe-label">
            Stock
            <input
              className="fe-input"
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </label>
          <label className="fe-label">
            Descripción
            <textarea className="fe-input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>

          {editing ? (
            <div className="fe-label">
              <span>Imágenes actuales</span>
              {attachedImages.length === 0 ? (
                <p className="fe-muted fe-mt-sm">Ninguna imagen vinculada.</p>
              ) : (
                <ul className="fe-image-list">
                  {attachedImages.map((img) => (
                    <li key={img.id} className="fe-image-item">
                      <div className="fe-image-thumb-wrap">
                        {img.url ? (
                          <img className="fe-image-thumb" src={img.url} alt={img.alt || 'Producto'} />
                        ) : (
                          <div className="fe-image-placeholder">Sin vista previa</div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="fe-btn fe-btn--small fe-btn--danger"
                        onClick={() => removeAttachedImage(img.id)}
                      >
                        Quitar
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}

          <label className="fe-label">
            {editing ? 'Añadir más imágenes (opcional)' : 'Imágenes (opcional)'}
            <input
              className="fe-input"
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFiles(e.target.files)}
            />
            <span className="fe-hint">Puedes elegir varios archivos; al editar se suman a las actuales salvo que las quites arriba.</span>
          </label>
          <div className="fe-form-actions">
            <button type="submit" className="fe-btn fe-btn--primary" disabled={editLoading}>
              {editing ? 'Guardar' : 'Crear'}
            </button>
            <button type="button" className="fe-btn fe-btn--ghost" onClick={resetForm}>
              Cancelar
            </button>
          </div>
        </form>
      ) : null}
    </div>
  )
}

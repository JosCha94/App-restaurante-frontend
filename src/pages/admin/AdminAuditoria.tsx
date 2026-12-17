/**
 * Bitácora de auditoría con filtros y comparación de datos JSON.
 */
import { useEffect, useState } from 'react'
import { apiListarAuditoria } from '../../services/api'
import { ErrorApi, type AuditoriaLogApi } from '../../types/admin'

/** Entidades sugeridas en el filtro (incluye nombres usados por el backend). */
const ENTIDADES_FILTRO = [
  'PaginaContenido',
  'PAGINAS_CONTENIDO',
  'Plato',
  'PLATOS',
  'Local',
  'LOCALES',
  'Pedido',
  'PEDIDOS',
  'RondaPedido',
  'RONDAS_PEDIDO',
  'Usuario',
  'USUARIOS',
]

/**
 * Vista de trazabilidad para administradores.
 */
export function AdminAuditoria() {
  const [logs, setLogs] = useState<AuditoriaLogApi[]>([])
  const [usuarioId, setUsuarioId] = useState('')
  const [entidad, setEntidad] = useState('')
  const [accion, setAccion] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [detalleId, setDetalleId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  /**
   * Consulta la API con los filtros del formulario.
   */
  const buscar = async () => {
    setCargando(true)
    setError(null)
    try {
      const resultado = await apiListarAuditoria({
        usuarioId: usuarioId ? Number(usuarioId) : undefined,
        entidad: entidad || undefined,
        accion: accion || undefined,
        desde: desde || undefined,
        hasta: hasta || undefined,
      })
      setLogs(resultado)
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'No se pudo cargar auditoría.',
      )
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    void buscar()
  }, [])

  const logSeleccionado = logs.find((l) => l.id === detalleId)

  return (
    <div>
      <h1 className="mb-20 text-[length:var(--text-display)] font-bold text-cacao">
        Auditoría
      </h1>

      <div className="mb-24 grid gap-12 rounded-[16px] border border-arena-oscura bg-white p-20 md:grid-cols-3">
        <label className="flex flex-col gap-6">
          <span className="text-[length:var(--text-pequeno)]">ID usuario</span>
          <input
            type="number"
            value={usuarioId}
            onChange={(e) => setUsuarioId(e.target.value)}
            className="rounded-[10px] border px-12 py-10"
          />
        </label>
        <label className="flex flex-col gap-6">
          <span className="text-[length:var(--text-pequeno)]">Entidad</span>
          <select
            value={entidad}
            onChange={(e) => setEntidad(e.target.value)}
            className="rounded-[10px] border px-12 py-10"
          >
            <option value="">Todas</option>
            {ENTIDADES_FILTRO.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-6">
          <span className="text-[length:var(--text-pequeno)]">Acción</span>
          <input
            type="text"
            value={accion}
            onChange={(e) => setAccion(e.target.value)}
            className="rounded-[10px] border px-12 py-10"
          />
        </label>
        <label className="flex flex-col gap-6">
          <span className="text-[length:var(--text-pequeno)]">Desde</span>
          <input
            type="date"
            value={desde}
            onChange={(e) => setDesde(e.target.value)}
            className="rounded-[10px] border px-12 py-10"
          />
        </label>
        <label className="flex flex-col gap-6">
          <span className="text-[length:var(--text-pequeno)]">Hasta</span>
          <input
            type="date"
            value={hasta}
            onChange={(e) => setHasta(e.target.value)}
            className="rounded-[10px] border px-12 py-10"
          />
        </label>
        <button
          type="button"
          onClick={() => void buscar()}
          className="self-end rounded-full bg-cacao px-20 py-12 text-arena"
        >
          Aplicar filtros
        </button>
      </div>

      {error && (
        <p className="mb-16 rounded-[12px] bg-terracota/15 px-14 py-12 text-terracota">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-[16px] border border-arena-oscura bg-white">
        <table className="min-w-full text-left text-[length:var(--text-pequeno)]">
          <thead className="border-b bg-arena/40">
            <tr>
              <th className="px-12 py-10">Fecha</th>
              <th className="px-12 py-10">Usuario</th>
              <th className="px-12 py-10">Acción</th>
              <th className="px-12 py-10">Entidad</th>
              <th className="px-12 py-10">Detalle</th>
              <th className="px-12 py-10" />
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-b border-arena-oscura/40">
                <td className="px-12 py-10 whitespace-nowrap">
                  {new Date(log.creadoEn).toLocaleString('es-PE')}
                </td>
                <td className="px-12 py-10">
                  {log.usuario
                    ? `${log.usuario.nombres} ${log.usuario.apellidos}`
                    : '—'}
                </td>
                <td className="px-12 py-10">{log.accion}</td>
                <td className="px-12 py-10">
                  {log.entidad} #{log.entidadId}
                </td>
                <td className="px-12 py-10 max-w-[200px] truncate">
                  {log.detalleResumen}
                </td>
                <td className="px-12 py-10">
                  <button
                    type="button"
                    onClick={() =>
                      setDetalleId(detalleId === log.id ? null : log.id)
                    }
                    className="text-terracota hover:underline"
                  >
                    Comparar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {cargando && <p className="mt-12 text-cacao-suave">Cargando…</p>}

      {logSeleccionado && (
        <div className="mt-24 grid gap-16 rounded-[16px] border border-oro/40 bg-white p-20 md:grid-cols-2">
          <p className="col-span-full font-semibold">
            Comparación registro #{logSeleccionado.id}
          </p>
          <div>
            <h3 className="mb-8 font-semibold text-cacao-suave">
              Datos anteriores
            </h3>
            <pre className="max-h-[320px] overflow-auto rounded-[8px] bg-arena/50 p-12 text-[length:var(--text-pequeno)]">
              {JSON.stringify(logSeleccionado.datosAnteriores, null, 2)}
            </pre>
          </div>
          <div>
            <h3 className="mb-8 font-semibold text-hoja">Datos nuevos</h3>
            <pre className="max-h-[320px] overflow-auto rounded-[8px] bg-arena/50 p-12 text-[length:var(--text-pequeno)]">
              {JSON.stringify(logSeleccionado.datosNuevos, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
/**
 * Panel principal del administrador: métricas rápidas y auditoría reciente.
 */
import { useEffect, useMemo, useState } from 'react'
import { apiListarAuditoria, apiListarPedidosAdmin } from '../../services/api'
import type { AuditoriaLogApi, PedidoAdminApi } from '../../types/admin'
import { formatoSoles } from '../../utils/pedidosAdmin'

/**
 * Cuenta pedidos en local aún en curso (cuentas abiertas).
 */
function contarLocalesActivos(pedidos: PedidoAdminApi[]): number {
  return pedidos.filter(
    (p) => p.modalidad === 'local' && p.estadoCuenta === 'en_curso',
  ).length
}

/**
 * Cuenta pedidos delivery pendientes de finalizar el envío.
 */
function contarDeliveryPendientes(pedidos: PedidoAdminApi[]): number {
  return pedidos.filter(
    (p) =>
      p.modalidad === 'delivery' &&
      p.estadoDelivery &&
      p.estadoDelivery !== 'enviado',
  ).length
}

/**
 * Suma totales de pedidos cerrados en el día actual (zona local del navegador).
 */
function totalFacturadoHoy(pedidos: PedidoAdminApi[]): number {
  const hoy = new Date()
  const inicioDia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
  return pedidos
    .filter((p) => {
      if (p.estadoCuenta !== 'cerrado') {
        return false
      }
      const fecha = new Date(p.creadoEn)
      return fecha >= inicioDia
    })
    .reduce((acc, p) => acc + Number(p.totalSoles), 0)
}

/**
 * Vista resumen operativo exclusiva del rol ADMIN.
 */
export function AdminDashboard() {
  const [pedidos, setPedidos] = useState<PedidoAdminApi[]>([])
  const [auditoria, setAuditoria] = useState<AuditoriaLogApi[]>([])
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true
    /**
     * Carga pedidos y últimos registros de auditoría en paralelo.
     */
    const cargar = async () => {
      setCargando(true)
      setError(null)
      try {
        const [listaPedidos, logs] = await Promise.all([
          apiListarPedidosAdmin({}),
          apiListarAuditoria({}),
        ])
        if (!activo) {
          return
        }
        setPedidos(listaPedidos)
        setAuditoria(logs.slice(0, 8))
      } catch {
        if (activo) {
          setError('No se pudieron cargar los datos del panel.')
        }
      } finally {
        if (activo) {
          setCargando(false)
        }
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [])

  const metricas = useMemo(
    () => ({
      localesActivos: contarLocalesActivos(pedidos),
      deliveryPendientes: contarDeliveryPendientes(pedidos),
      facturadoHoy: totalFacturadoHoy(pedidos),
    }),
    [pedidos],
  )

  return (
    <div>
      <h1 className="mb-24 text-[length:var(--text-display)] font-bold text-cacao">
        Panel general
      </h1>

      {error && (
        <p className="mb-20 rounded-[12px] bg-terracota/15 px-16 py-12 text-terracota">
          {error}
        </p>
      )}

      <ul className="mb-32 grid gap-16 sm:grid-cols-3">
        <li className="rounded-[16px] border border-arena-oscura bg-white p-20">
          <p className="text-[length:var(--text-pequeno)] text-cacao-suave">
            Pedidos en local activos
          </p>
          <p className="mt-8 text-[length:var(--text-titulo)] font-bold text-terracota">
            {cargando ? '…' : metricas.localesActivos}
          </p>
        </li>
        <li className="rounded-[16px] border border-arena-oscura bg-white p-20">
          <p className="text-[length:var(--text-pequeno)] text-cacao-suave">
            Delivery pendiente / en envío
          </p>
          <p className="mt-8 text-[length:var(--text-titulo)] font-bold text-hoja">
            {cargando ? '…' : metricas.deliveryPendientes}
          </p>
        </li>
        <li className="rounded-[16px] border border-arena-oscura bg-white p-20">
          <p className="text-[length:var(--text-pequeno)] text-cacao-suave">
            Total facturado hoy
          </p>
          <p className="mt-8 text-[length:var(--text-titulo)] font-bold text-cacao">
            {cargando ? '…' : formatoSoles(metricas.facturadoHoy)}
          </p>
        </li>
      </ul>

      <section>
        <h2 className="mb-16 text-[length:var(--text-subtitulo)] font-semibold text-cacao">
          Últimos movimientos de auditoría
        </h2>
        <div className="overflow-x-auto rounded-[16px] border border-arena-oscura bg-white">
          <table className="min-w-full text-left text-[length:var(--text-pequeno)] md:text-[length:var(--text-cuerpo)]">
            <thead className="border-b border-arena-oscura bg-arena/50">
              <tr>
                <th className="px-16 py-12 font-semibold">Fecha</th>
                <th className="px-16 py-12 font-semibold">Usuario</th>
                <th className="px-16 py-12 font-semibold">Acción</th>
                <th className="px-16 py-12 font-semibold">Detalle</th>
              </tr>
            </thead>
            <tbody>
              {auditoria.map((log) => (
                <tr key={log.id} className="border-b border-arena-oscura/60">
                  <td className="px-16 py-12 whitespace-nowrap">
                    {new Date(log.creadoEn).toLocaleString('es-PE')}
                  </td>
                  <td className="px-16 py-12">
                    {log.usuario
                      ? `${log.usuario.nombres} ${log.usuario.apellidos}`
                      : 'Sistema'}
                  </td>
                  <td className="px-16 py-12">{log.accion}</td>
                  <td className="px-16 py-12 text-cacao-suave">
                    {log.detalleResumen}
                  </td>
                </tr>
              ))}
              {!cargando && auditoria.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-16 py-20 text-center text-cacao-suave">
                    Sin registros recientes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
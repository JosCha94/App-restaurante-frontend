/**
 * Gestión de entregas a domicilio para ADMIN y DELIVERY.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuthAdmin } from '../../context/AuthAdminContext'
import { usePedidosTiempoReal } from '../../hooks/usePedidosTiempoReal'
import {
  apiActualizarEstadoDelivery,
  apiAsignarPedidos,
  apiHistorialPedido,
  apiListarLocales,
  apiListarPedidosAdmin,
} from '../../services/api'
import {
  ErrorApi,
  type HistorialEstadoApi,
  type LocalApi,
  type PedidoAdminApi,
} from '../../types/admin'
import {
  localIdParaConsultaPedidos,
  rolRestringidoPorSede,
} from '../../utils/sedeAdmin'
import {
  etiquetaEstadoDelivery,
  formatoSoles,
  siguienteEstadoDelivery,
} from '../../utils/pedidosAdmin'

type FiltroAsignacion = 'sin_asignar' | 'mis_pedidos' | 'todos'

/**
 * Aplica filtro de asignación para repartidores.
 */
function filtrarDelivery(
  pedidos: PedidoAdminApi[],
  filtro: FiltroAsignacion,
  usuarioId?: number,
): PedidoAdminApi[] {
  if (filtro === 'todos') {
    return pedidos
  }
  if (filtro === 'sin_asignar') {
    return pedidos.filter((p) => !p.deliveryUsuarioId)
  }
  return pedidos.filter((p) => p.deliveryUsuarioId === usuarioId)
}

/**
 * Vista de pedidos delivery con asignación y avance de envío.
 */
export function AdminPedidosDelivery() {
  const { usuario, tieneRol } = useAuthAdmin()
  const [pedidos, setPedidos] = useState<PedidoAdminApi[]>([])
  const [locales, setLocales] = useState<LocalApi[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [filtroAsignacion, setFiltroAsignacion] =
    useState<FiltroAsignacion>('sin_asignar')
  const [seleccionados, setSeleccionados] = useState<Set<number>>(new Set())
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)
  const [historialAbierto, setHistorialAbierto] = useState<number | null>(null)
  const [historial, setHistorial] = useState<HistorialEstadoApi[]>([])

  const esAdmin = tieneRol('ADMIN')
  const puedeAsignarse = tieneRol('DELIVERY')
  const sedeRestringida =
    usuario != null && rolRestringidoPorSede(usuario.rolCodigo)
  const sinSedeAsignada = sedeRestringida && usuario?.localId == null

  /**
   * Obtiene pedidos delivery desde la API.
   */
  const recargar = useCallback(async (silencioso = false) => {
    if (!silencioso) {
      setCargando(true)
    }
    setError(null)
    try {
      const lista = await apiListarPedidosAdmin({
        modalidad: 'delivery',
        q: busqueda || undefined,
        localId: localIdParaConsultaPedidos(usuario, ''),
      })
      setPedidos(lista)
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'Error al cargar entregas.',
      )
    } finally {
      if (!silencioso) {
        setCargando(false)
      }
    }
  }, [busqueda, usuario])

  const recargarEnVivo = useCallback(() => {
    void recargar(true)
  }, [recargar])

  usePedidosTiempoReal(recargarEnVivo)

  useEffect(() => {
    void recargar()
  }, [recargar])

  useEffect(() => {
    let activo = true
    const cargarLocales = async () => {
      try {
        const lista = await apiListarLocales()
        if (activo) {
          setLocales(lista)
        }
      } catch {
        /* solo para mostrar nombre de sede */
      }
    }
    void cargarLocales()
    return () => {
      activo = false
    }
  }, [])

  const pedidosVisibles = useMemo(
    () => filtrarDelivery(pedidos, filtroAsignacion, usuario?.id),
    [pedidos, filtroAsignacion, usuario?.id],
  )

  const alternarSeleccion = (id: number) => {
    setSeleccionados((prev) => {
      const copia = new Set(prev)
      if (copia.has(id)) {
        copia.delete(id)
      } else {
        copia.add(id)
      }
      return copia
    })
  }

  const asignarmeEntregas = async () => {
    const ids = [...seleccionados]
    if (ids.length === 0) {
      setError('Seleccione pedidos para asignarse.')
      return
    }
    try {
      await apiAsignarPedidos(ids)
      setSeleccionados(new Set())
      await recargar()
    } catch (err) {
      setError(err instanceof ErrorApi ? err.message : 'Error al asignar.')
    }
  }

  const avanzarEnvio = async (pedido: PedidoAdminApi) => {
    if (!pedido.estadoDelivery) {
      return
    }
    const siguiente = siguienteEstadoDelivery(pedido.estadoDelivery)
    if (!siguiente) {
      return
    }
    try {
      await apiActualizarEstadoDelivery(pedido.id, siguiente)
      await recargar()
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'No se pudo actualizar el envío.',
      )
    }
  }

  const verHistorial = async (pedidoId: number) => {
    if (historialAbierto === pedidoId) {
      setHistorialAbierto(null)
      return
    }
    try {
      const datos = await apiHistorialPedido(pedidoId)
      setHistorial(datos)
      setHistorialAbierto(pedidoId)
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'Historial no disponible.',
      )
    }
  }

  return (
    <div>
      <h1 className="mb-20 text-[length:var(--text-display)] font-bold text-cacao">
        Pedidos delivery
      </h1>

      <div className="mb-20 flex flex-wrap gap-12">
        <input
          type="search"
          placeholder="ID, código, nombre o documento"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="min-w-[200px] flex-1 rounded-[12px] border border-arena-oscura px-14 py-12"
        />
        {sedeRestringida && (
          <p className="self-center rounded-[12px] border border-arena-oscura bg-arena/50 px-14 py-12 text-[length:var(--text-pequeno)] text-cacao-suave">
            {sinSedeAsignada
              ? 'Sin sede asignada en su cuenta'
              : (locales.find((l) => l.id === usuario?.localId)?.nombre ??
                `Sede #${usuario?.localId}`)}
          </p>
        )}
        <button
          type="button"
          onClick={() => void recargar()}
          className="rounded-full bg-cacao px-20 py-12 text-arena"
        >
          Buscar
        </button>
      </div>

      <div className="mb-20 flex flex-wrap gap-8">
        {(
          [
            ['sin_asignar', 'Sin asignar'],
            ['mis_pedidos', 'Mis entregas'],
            ['todos', 'Todos'],
          ] as const
        ).map(([valor, etiqueta]) => (
          <button
            key={valor}
            type="button"
            onClick={() => setFiltroAsignacion(valor)}
            className={[
              'rounded-full px-18 py-10 text-[length:var(--text-pequeno)] font-semibold',
              filtroAsignacion === valor
                ? 'bg-hoja text-white'
                : 'border border-arena-oscura bg-white',
            ].join(' ')}
          >
            {etiqueta}
          </button>
        ))}
      </div>

      {puedeAsignarse && (
        <button
          type="button"
          onClick={() => void asignarmeEntregas()}
          className="mb-20 rounded-full bg-hoja px-22 py-12 font-semibold text-white"
        >
          Asignarme pedidos para entrega
        </button>
      )}

      {error && (
        <p className="mb-16 rounded-[12px] bg-terracota/15 px-14 py-12 text-terracota">
          {error}
        </p>
      )}

      <ul className="flex flex-col gap-20">
        {pedidosVisibles.map((pedido) => {
          const mio = pedido.deliveryUsuarioId === usuario?.id
          const operable = mio || tieneRol('ADMIN')
          const ronda = pedido.rondas[0]
          return (
            <li
              key={pedido.id}
              className="rounded-[16px] border border-arena-oscura bg-white p-20"
            >
              <div className="mb-12 flex flex-wrap gap-12">
                {puedeAsignarse && !pedido.deliveryUsuarioId && (
                  <input
                    type="checkbox"
                    checked={seleccionados.has(pedido.id)}
                    onChange={() => alternarSeleccion(pedido.id)}
                  />
                )}
                <div>
                  <p className="font-bold">{pedido.codigoPedido}</p>
                  <p className="text-[length:var(--text-pequeno)] text-cacao-suave">
                    {pedido.clienteNombre} · {pedido.clienteNumDoc}
                  </p>
                  <p className="font-semibold text-terracota">
                    {formatoSoles(pedido.totalSoles)}
                  </p>
                  {pedido.estadoDelivery && (
                    <p className="mt-4 text-[length:var(--text-pequeno)]">
                      Estado: {etiquetaEstadoDelivery[pedido.estadoDelivery]}
                    </p>
                  )}
                </div>
              </div>

              {ronda && (
                <ul className="mb-12 space-y-4 text-[length:var(--text-pequeno)]">
                  {ronda.items.map((item) => (
                    <li key={item.id}>
                      {item.cantidad}× {item.nombrePlatoSnapshot}
                    </li>
                  ))}
                </ul>
              )}

              {operable &&
                pedido.estadoDelivery &&
                siguienteEstadoDelivery(pedido.estadoDelivery) && (
                  <button
                    type="button"
                    onClick={() => void avanzarEnvio(pedido)}
                    className="mr-8 rounded-full bg-cacao px-16 py-8 text-arena"
                  >
                    Pasar a{' '}
                    {
                      etiquetaEstadoDelivery[
                        siguienteEstadoDelivery(pedido.estadoDelivery)!
                      ]
                    }
                  </button>
                )}
              {esAdmin && (
                <button
                  type="button"
                  onClick={() => void verHistorial(pedido.id)}
                  className="rounded-full border border-arena-oscura px-16 py-8"
                >
                  Historial
                </button>
              )}

              {esAdmin && historialAbierto === pedido.id && (
                <ul className="mt-12 space-y-4 text-[length:var(--text-pequeno)] text-cacao-suave">
                  {historial.map((h) => (
                    <li key={h.id}>
                      {new Date(h.creadoEn).toLocaleString('es-PE')}:{' '}
                      {h.estadoAnterior ?? '—'} → {h.estadoNuevo}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>

      {!cargando && pedidosVisibles.length === 0 && (
        <p className="text-cacao-suave">No hay entregas con estos filtros.</p>
      )}
    </div>
  )
}
/**
 * Gestión de pedidos en salón para ADMIN, CAMARERO y COCINA.
 */
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuthAdmin } from '../../context/AuthAdminContext'
import { usePedidosTiempoReal } from '../../hooks/usePedidosTiempoReal'
import {
  apiActualizarEstadoRonda,
  apiAgregarRonda,
  apiAsignarPedidos,
  apiCerrarPedido,
  apiHistorialPedido,
  apiListarLocales,
  apiListarPedidosAdmin,
  apiListarPlatos,
} from '../../services/api'
import {
  ErrorApi,
  type EstadoRonda,
  type HistorialEstadoApi,
  type LocalApi,
  type PedidoAdminApi,
  type PlatoApi,
} from '../../types/admin'
import {
  localIdParaConsultaPedidos,
  rolRestringidoPorSede,
} from '../../utils/sedeAdmin'
import { generarBoletaPdf } from '../../utils/boletaPedido'
import {
  botonAvanzarRonda,
  etiquetaEstadoRonda,
  filtrarPedidosCocina,
  formatoSoles,
  textoBotonAvanzarRonda,
  type FiltroCocinaLocal,
} from '../../utils/pedidosAdmin'

type FiltroAsignacion = 'sin_asignar' | 'mis_pedidos' | 'todos'

/**
 * Filtra pedidos según pestaña de asignación y usuario actual.
 */
function filtrarPorAsignacion(
  pedidos: PedidoAdminApi[],
  filtro: FiltroAsignacion,
  usuarioId: number | undefined,
): PedidoAdminApi[] {
  if (filtro === 'todos') {
    return pedidos
  }
  if (filtro === 'sin_asignar') {
    return pedidos.filter((p) => !p.camareroId)
  }
  return pedidos.filter((p) => p.camareroId === usuarioId)
}

/**
 * Lista y opera pedidos en modalidad local (rondas, asignación, cierre).
 */
export function AdminPedidosLocal() {
  const { usuario, tieneRol } = useAuthAdmin()
  const [pedidos, setPedidos] = useState<PedidoAdminApi[]>([])
  const [locales, setLocales] = useState<LocalApi[]>([])
  const [platos, setPlatos] = useState<PlatoApi[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [localId, setLocalId] = useState('')
  const [filtroAsignacion, setFiltroAsignacion] =
    useState<FiltroAsignacion>('sin_asignar')
  const [filtroCocina, setFiltroCocina] =
    useState<FiltroCocinaLocal>('nuevo_pedido')
  const [seleccionados, setSeleccionados] = useState<Set<number>>(new Set())
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)
  const [pedidoRondaAbierto, setPedidoRondaAbierto] = useState<number | null>(
    null,
  )
  const [itemsRonda, setItemsRonda] = useState<
    Array<{ platoId: number; cantidad: number }>
  >([{ platoId: 0, cantidad: 1 }])
  const [notasRonda, setNotasRonda] = useState('')
  const [historialAbierto, setHistorialAbierto] = useState<number | null>(null)
  const [historial, setHistorial] = useState<HistorialEstadoApi[]>([])

  /** Solo camareros pueden auto-asignarse (no ADMIN ni cocina). */
  const esAdmin = tieneRol('ADMIN')
  const puedeAsignarse = tieneRol('CAMARERO')
  const esCocina = tieneRol('COCINA')
  const puedeGestionarSalon = tieneRol('ADMIN', 'CAMARERO')
  const sedeRestringida =
    usuario != null && rolRestringidoPorSede(usuario.rolCodigo)
  const sinSedeAsignada = sedeRestringida && usuario?.localId == null

  /**
   * Recarga el listado desde GET /pedidos?modalidad=local.
   */
  const recargarPedidos = useCallback(async (silencioso = false) => {
    if (!silencioso) {
      setCargando(true)
    }
    setError(null)
    try {
      const lista = await apiListarPedidosAdmin({
        modalidad: 'local',
        q: busqueda || undefined,
        localId: localIdParaConsultaPedidos(usuario, localId),
      })
      setPedidos(lista)
    } catch (err) {
      setError(
        err instanceof ErrorApi
          ? err.message
          : 'Error al cargar pedidos en local.',
      )
    } finally {
      if (!silencioso) {
        setCargando(false)
      }
    }
  }, [busqueda, localId, usuario])

  const recargarEnVivo = useCallback(() => {
    void recargarPedidos(true)
  }, [recargarPedidos])

  usePedidosTiempoReal(recargarEnVivo)

  useEffect(() => {
    void recargarPedidos()
  }, [recargarPedidos])

  useEffect(() => {
    let activo = true
    const cargarExtras = async () => {
      try {
        const [listaLocales, listaPlatos] = await Promise.all([
          apiListarLocales(),
          apiListarPlatos(),
        ])
        if (activo) {
          setLocales(listaLocales)
          setPlatos(listaPlatos)
          if (listaPlatos[0]) {
            setItemsRonda([{ platoId: listaPlatos[0].id, cantidad: 1 }])
          }
        }
      } catch {
        // Catálogo auxiliar: fallo silencioso
      }
    }
    void cargarExtras()
    return () => {
      activo = false
    }
  }, [])

  const pedidosVisibles = useMemo(() => {
    if (esCocina) {
      return filtrarPedidosCocina(pedidos, filtroCocina)
    }
    return filtrarPorAsignacion(pedidos, filtroAsignacion, usuario?.id)
  }, [pedidos, filtroAsignacion, filtroCocina, esCocina, usuario?.id])

  /**
   * Alterna la selección múltiple de un pedido para asignación.
   */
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

  /**
   * Asigna al camarero actual los pedidos marcados con checkboxes.
   */
  const manejarAsignarme = async () => {
    const ids = [...seleccionados]
    if (ids.length === 0) {
      setError('Seleccione al menos un pedido.')
      return
    }
    setError(null)
    try {
      await apiAsignarPedidos(ids)
      setSeleccionados(new Set())
      await recargarPedidos()
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'No se pudo asignar pedidos.',
      )
    }
  }

  /**
   * Avanza el estado de una ronda al estado indicado (validado en UI y API).
   */
  const avanzarRonda = async (rondaId: number, nuevoEstado: EstadoRonda) => {
    setError(null)
    try {
      await apiActualizarEstadoRonda(rondaId, nuevoEstado)
      if (esCocina && nuevoEstado === 'en_preparacion') {
        setFiltroCocina('en_preparacion')
      }
      if (esCocina && nuevoEstado === 'listo_para_servir') {
        setFiltroCocina('nuevo_pedido')
      }
      await recargarPedidos()
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'No se pudo actualizar la ronda.',
      )
    }
  }

  /**
   * Agrega una ronda adicional con platos seleccionados.
   */
  const manejarAgregarRonda = async (pedidoId: number) => {
    const itemsValidos = itemsRonda.filter((i) => i.platoId > 0 && i.cantidad > 0)
    if (itemsValidos.length === 0) {
      setError('Agregue al menos un plato a la ronda.')
      return
    }
    try {
      await apiAgregarRonda(pedidoId, itemsValidos, notasRonda || undefined)
      setPedidoRondaAbierto(null)
      setNotasRonda('')
      await recargarPedidos()
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'No se pudo agregar la ronda.',
      )
    }
  }

  /**
   * Cierra la cuenta del pedido cuando el servicio terminó (con confirmación).
   */
  const manejarCerrarCuenta = async (pedido: PedidoAdminApi) => {
    const mensaje = [
      `¿Cerrar la cuenta del pedido ${pedido.codigoPedido}?`,
      '',
      `Cliente: ${pedido.clienteNombre}`,
      `Total: ${formatoSoles(pedido.totalSoles)}`,
      '',
      'No podrá agregar más rondas a este pedido.',
    ].join('\n')
    if (!window.confirm(mensaje)) {
      return
    }
    setError(null)
    try {
      await apiCerrarPedido(pedido.id)
      await recargarPedidos()
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'No se pudo cerrar la cuenta.',
      )
    }
  }

  /**
   * Carga y muestra el historial de estados de un pedido.
   */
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
        err instanceof ErrorApi
          ? err.message
          : 'No tiene permiso para ver el historial.',
      )
    }
  }

  const montoPreviewRonda = useMemo(() => {
    return itemsRonda.reduce((acc, item) => {
      const plato = platos.find((p) => p.id === item.platoId)
      if (!plato) {
        return acc
      }
      return acc + Number(plato.precioSoles) * item.cantidad
    }, 0)
  }, [itemsRonda, platos])

  return (
    <div>
      <h1 className="mb-20 text-[length:var(--text-display)] font-bold text-cacao">
        Pedidos en local
      </h1>

      <div className="mb-20 flex flex-wrap gap-12">
        <input
          type="search"
          placeholder="Buscar por ID, código, nombre o DNI/CE"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="min-w-[200px] flex-1 rounded-[12px] border border-arena-oscura px-14 py-12"
        />
        {esAdmin ? (
          <select
            value={localId}
            onChange={(e) => setLocalId(e.target.value)}
            className="rounded-[12px] border border-arena-oscura px-14 py-12"
          >
            <option value="">Todas las sedes</option>
            {locales.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nombre}
              </option>
            ))}
          </select>
        ) : (
          sedeRestringida && (
            <p className="self-center rounded-[12px] border border-arena-oscura bg-arena/50 px-14 py-12 text-[length:var(--text-pequeno)] text-cacao-suave">
              {sinSedeAsignada
                ? 'Sin sede asignada en su cuenta'
                : (locales.find((l) => l.id === usuario?.localId)?.nombre ??
                  `Sede #${usuario?.localId}`)}
            </p>
          )
        )}
        <button
          type="button"
          onClick={() => void recargarPedidos()}
          className="rounded-full bg-cacao px-20 py-12 text-arena"
        >
          Buscar
        </button>
      </div>

      <div className="mb-20 flex flex-wrap gap-8">
        {esCocina
          ? (
              [
                ['nuevo_pedido', 'Nuevo pedido'],
                ['en_preparacion', 'En preparación'],
              ] as const
            ).map(([valor, etiqueta]) => (
              <button
                key={valor}
                type="button"
                onClick={() => setFiltroCocina(valor)}
                className={[
                  'rounded-full px-18 py-10 text-[length:var(--text-pequeno)] font-semibold',
                  filtroCocina === valor
                    ? 'bg-terracota text-white'
                    : 'border border-arena-oscura bg-white',
                ].join(' ')}
              >
                {etiqueta}
              </button>
            ))
          : (
              [
                ['sin_asignar', 'Sin asignar'],
                ['mis_pedidos', 'Mis pedidos asignados'],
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
                    ? 'bg-terracota text-white'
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
          onClick={() => void manejarAsignarme()}
          className="mb-20 rounded-full bg-hoja px-22 py-12 font-semibold text-white"
        >
          Asignarme pedidos seleccionados
        </button>
      )}

      {error && (
        <p className="mb-16 rounded-[12px] bg-terracota/15 px-14 py-12 text-terracota">
          {error}
        </p>
      )}

      {cargando && (
        <p className="text-cacao-suave">Cargando pedidos…</p>
      )}

      <ul className="flex flex-col gap-20">
        {pedidosVisibles.map((pedido) => {
          const asignadoAMi = pedido.camareroId === usuario?.id
          const mostrarOperacionesSalon =
            (asignadoAMi || tieneRol('ADMIN')) && puedeGestionarSalon
          return (
            <li
              key={pedido.id}
              className="rounded-[16px] border border-arena-oscura bg-white p-20"
            >
              <div className="mb-12 flex flex-wrap items-start gap-12">
                {puedeAsignarse && !pedido.camareroId && (
                  <input
                    type="checkbox"
                    checked={seleccionados.has(pedido.id)}
                    onChange={() => alternarSeleccion(pedido.id)}
                    aria-label={`Seleccionar pedido ${pedido.codigoPedido}`}
                  />
                )}
                <div className="flex-1">
                  <p className="font-bold text-cacao">
                    {pedido.codigoPedido}{' '}
                    <span className="font-normal text-cacao-suave">
                      (#{pedido.id})
                    </span>
                  </p>
                  <p className="text-[length:var(--text-pequeno)] text-cacao-suave">
                    {pedido.clienteNombre} · {pedido.clienteNumDoc}
                  </p>
                  <p className="text-[length:var(--text-pequeno)]">
                    {pedido.local?.nombre ?? 'Sin sede'} ·{' '}
                    {formatoSoles(pedido.totalSoles)} · {pedido.estadoCuenta}
                  </p>
                </div>
              </div>

              {pedido.rondas.map((ronda) => (
                <section
                  key={ronda.id}
                  className="mb-12 rounded-[12px] bg-arena/40 p-14"
                >
                  <p className="mb-8 font-semibold">
                    Ronda {ronda.numeroRonda} —{' '}
                    {etiquetaEstadoRonda[ronda.estado]}
                  </p>
                  <ul className="mb-8 space-y-4 text-[length:var(--text-pequeno)]">
                    {ronda.items.map((item) => (
                      <li key={item.id} className="flex justify-between">
                        <span>
                          {item.cantidad}× {item.nombrePlatoSnapshot}
                        </span>
                        <span>{formatoSoles(item.subtotalSoles)}</span>
                      </li>
                    ))}
                  </ul>
                  {(() => {
                    const { visible, siguiente } = botonAvanzarRonda(
                      ronda.estado,
                      {
                        cuentaEnCurso: pedido.estadoCuenta === 'en_curso',
                        esAdmin,
                        esCocina,
                        camareroAsignadoAlPedido: asignadoAMi,
                      },
                    )
                    if (!visible || !siguiente) {
                      return null
                    }
                    return (
                      <button
                        type="button"
                        onClick={() => void avanzarRonda(ronda.id, siguiente)}
                        className="rounded-full bg-cacao px-16 py-8 text-[length:var(--text-pequeno)] text-arena"
                      >
                        {textoBotonAvanzarRonda(siguiente)}
                      </button>
                    )
                  })()}
                </section>
              ))}

              {mostrarOperacionesSalon && pedido.estadoCuenta === 'en_curso' && (
                <div className="mt-12 flex flex-wrap gap-8">
                  <button
                    type="button"
                    onClick={() =>
                      setPedidoRondaAbierto(
                        pedidoRondaAbierto === pedido.id ? null : pedido.id,
                      )
                    }
                    className="rounded-full border border-terracota px-16 py-8 text-terracota"
                  >
                    Agregar ronda (postre / adicional)
                  </button>
                  <button
                    type="button"
                    onClick={() => void manejarCerrarCuenta(pedido)}
                    className="rounded-full bg-oro px-16 py-8 font-semibold text-cacao"
                  >
                    Cerrar cuenta
                  </button>
                  {esAdmin && (
                    <button
                      type="button"
                      onClick={() => void verHistorial(pedido.id)}
                      className="rounded-full border border-arena-oscura px-16 py-8"
                    >
                      {historialAbierto === pedido.id
                        ? 'Ocultar historial'
                        : 'Ver historial'}
                    </button>
                  )}
                </div>
              )}

              {mostrarOperacionesSalon && pedido.estadoCuenta === 'cerrado' && (
                <div className="mt-12 flex flex-wrap items-center gap-12">
                  <span className="rounded-full bg-hoja/20 px-14 py-8 text-[length:var(--text-pequeno)] font-semibold text-hoja">
                    Cuenta cerrada
                  </span>
                  <button
                    type="button"
                    onClick={() => generarBoletaPdf(pedido)}
                    className="rounded-full border border-cacao bg-white px-16 py-8 text-[length:var(--text-pequeno)] font-semibold text-cacao hover:bg-arena/60"
                  >
                    Generar boleta (PDF)
                  </button>
                </div>
              )}

              {pedidoRondaAbierto === pedido.id && (
                <div className="mt-16 rounded-[12px] border border-oro/50 p-16">
                  <p className="mb-12 font-semibold">Nueva ronda</p>
                  {itemsRonda.map((item, indice) => (
                    <div key={indice} className="mb-8 flex flex-wrap gap-8">
                      <select
                        value={item.platoId}
                        onChange={(e) => {
                          const copia = [...itemsRonda]
                          copia[indice] = {
                            ...copia[indice],
                            platoId: Number(e.target.value),
                          }
                          setItemsRonda(copia)
                        }}
                        className="flex-1 rounded-[8px] border px-10 py-8"
                      >
                        <option value={0}>Elija plato</option>
                        {platos.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nombre} ({formatoSoles(p.precioSoles)})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={1}
                        value={item.cantidad}
                        onChange={(e) => {
                          const copia = [...itemsRonda]
                          copia[indice] = {
                            ...copia[indice],
                            cantidad: Number(e.target.value),
                          }
                          setItemsRonda(copia)
                        }}
                        className="w-80 rounded-[8px] border px-10 py-8"
                      />
                    </div>
                  ))}
                  <textarea
                    rows={2}
                    placeholder="Notas de ronda"
                    value={notasRonda}
                    onChange={(e) => setNotasRonda(e.target.value)}
                    className="mb-12 w-full rounded-[8px] border px-10 py-8"
                  />
                  <p className="mb-12 text-[length:var(--text-pequeno)]">
                    Monto a sumar (aprox.): {formatoSoles(montoPreviewRonda)}
                  </p>
                  <button
                    type="button"
                    onClick={() => void manejarAgregarRonda(pedido.id)}
                    className="rounded-full bg-terracota px-18 py-10 text-white"
                  >
                    Confirmar ronda
                  </button>
                </div>
              )}

              {esAdmin && historialAbierto === pedido.id && (
                <ul className="mt-12 space-y-6 text-[length:var(--text-pequeno)] text-cacao-suave">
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
        <p className="text-cacao-suave">No hay pedidos con estos filtros.</p>
      )}
    </div>
  )
}
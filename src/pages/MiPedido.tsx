import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { usePedido } from '../context/PedidoContext'
import {
  useLocalesPublicos,
  usePlatosPublicos,
} from '../hooks/useDatosPublicos'
import { apiCrearPedido } from '../services/api'
import { platoIdNumericoDesdeCarrito } from '../services/mapeadores'
import { ErrorApi } from '../types/admin'
import type { DatosEntrega, PedidoConfirmado } from '../types/pedido'

/**
 * Valida nombre y documento del cliente.
 * @returns Mensaje de error en español o null si todo es válido.
 */
function validarCliente(
  nombreCompleto: string,
  tipoDocumento: 'DNI' | 'CE',
  numeroDocumento: string,
): string | null {
  const nombre = nombreCompleto.trim()
  if (nombre.length < 3) {
    return 'El nombre completo debe tener al menos 3 caracteres.'
  }
  const doc = numeroDocumento.trim()
  if (tipoDocumento === 'DNI') {
    if (!/^\d{8}$/.test(doc)) {
      return 'El DNI debe tener exactamente 8 dígitos numéricos.'
    }
  } else if (!/^[A-Z0-9]{9,12}$/.test(doc)) {
    return 'El CE debe ser alfanumérico en mayúsculas, entre 9 y 12 caracteres.'
  }
  return null
}

/** Valida que se haya elegido sede cuando la modalidad es «Estoy en local». */
function validarModalidadLocal(localId: string): string | null {
  if (!localId) return 'Selecciona una sede.'
  return null
}

/** Valida dirección y teléfono cuando la modalidad es delivery. */
function validarModalidadDelivery(
  direccion: string,
  telefono: string,
): string | null {
  if (!direccion.trim()) return 'La dirección de entrega es obligatoria.'
  const tel = telefono.trim()
  if (tel.length < 9) {
    return 'Ingresa un teléfono o WhatsApp válido (mínimo 9 caracteres).'
  }
  return null
}

/**
 * Carrito, formulario de cliente/entrega y pantalla de resumen al confirmar.
 * Los datos del cliente permanecen al cambiar entre local y delivery.
 */
export function MiPedido() {
  const pedido = usePedido()
  const { datos: platos } = usePlatosPublicos()
  const { datos: locales } = useLocalesPublicos()
  const [error, setError] = useState<string | null>(null)
  const [confirmado, setConfirmado] = useState<PedidoConfirmado | null>(null)
  const [codigoPedido, setCodigoPedido] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  /** Une ítems del carrito con el catálogo de platos para mostrar nombres y precios. */
  const lineas = useMemo(() => {
    return pedido.carrito
      .map((item) => {
        const plato = platos.find((p) => p.id === item.platoId)
        if (!plato) return null
        return { plato, cantidad: item.cantidad }
      })
      .filter((l): l is NonNullable<typeof l> => l !== null)
  }, [pedido.carrito, platos])

  /** Hay IDs guardados que no existen en el catálogo actual (p. ej. mock vs API). */
  const carritoDesincronizado =
    pedido.carrito.length > 0 && lineas.length === 0

  /** Suma de precio × cantidad de todas las líneas del carrito (soles). */
  const subtotal = useMemo(
    () =>
      lineas.reduce((acc, l) => acc + l.plato.precio * l.cantidad, 0),
    [lineas],
  )

  /** Filtra y formatea el input según DNI (8 dígitos) o CE (9–12 alfanuméricos mayúsculas). */
  const manejarCambioDocumento = (valor: string) => {
    if (pedido.tipoDocumento === 'DNI') {
      pedido.setNumeroDocumento(valor.replace(/\D/g, '').slice(0, 8))
      return
    }
    pedido.setNumeroDocumento(
      valor.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 12),
    )
  }

  /**
   * Envío del formulario: valida cliente, luego solo la rama activa (local o delivery),
   * y guarda el pedido en estado local para mostrar el resumen.
   */
  const manejarConfirmar = async (evento: FormEvent) => {
    evento.preventDefault()
    setError(null)

    if (lineas.length === 0) {
      setError('Agrega al menos un plato desde la carta.')
      return
    }

    const errorCliente = validarCliente(
      pedido.nombreCompleto,
      pedido.tipoDocumento,
      pedido.numeroDocumento,
    )
    if (errorCliente) {
      setError(errorCliente)
      return
    }

    const datosBase = {
      nombreCompleto: pedido.nombreCompleto.trim(),
      tipoDocumento: pedido.tipoDocumento,
      numeroDocumento: pedido.numeroDocumento.trim(),
      ...(pedido.notasCocina.trim()
        ? { notasCocina: pedido.notasCocina.trim() }
        : {}),
    }

    let entrega: DatosEntrega

    if (pedido.modalidad === 'local') {
      const errorLocal = validarModalidadLocal(pedido.localId)
      if (errorLocal) {
        setError(errorLocal)
        return
      }
      entrega = {
        ...datosBase,
        modalidad: 'local',
        localId: pedido.localId,
      }
    } else {
      const errorDelivery = validarModalidadDelivery(
        pedido.direccion,
        pedido.telefono,
      )
      if (errorDelivery) {
        setError(errorDelivery)
        return
      }
      entrega = {
        ...datosBase,
        modalidad: 'delivery',
        direccion: pedido.direccion.trim(),
        referencia: pedido.referencia.trim(),
        telefono: pedido.telefono.trim(),
      }
    }

    const itemsApi = lineas
      .map((linea) => {
        const idNumerico = platoIdNumericoDesdeCarrito(linea.plato.id)
        if (!idNumerico) {
          return null
        }
        return { platoId: idNumerico, cantidad: linea.cantidad }
      })
      .filter((i): i is { platoId: number; cantidad: number } => i !== null)

    if (itemsApi.length !== lineas.length) {
      setError(
        'No se pudo enviar el pedido: el catálogo no proviene de la API. Verifique que el servidor esté activo.',
      )
      return
    }

    setEnviando(true)
    try {
      const respuesta = await apiCrearPedido({
        clienteNombre: entrega.nombreCompleto,
        clienteNumDoc: entrega.numeroDocumento,
        modalidad: entrega.modalidad,
        localId:
          entrega.modalidad === 'local'
            ? Number.parseInt(entrega.localId, 10)
            : undefined,
        items: itemsApi,
      })
      setCodigoPedido(respuesta.codigoPedido)
      setConfirmado({
        lineas,
        entrega,
        subtotal,
      })
    } catch (err) {
      setError(
        err instanceof ErrorApi
          ? err.message
          : 'No se pudo registrar el pedido. Intente nuevamente.',
      )
    } finally {
      setEnviando(false)
    }
  }

  /** Vacía carrito y formulario tras un pedido confirmado. */
  const iniciarNuevoPedido = () => {
    pedido.reiniciarPedido()
    setConfirmado(null)
    setCodigoPedido(null)
    setError(null)
  }

  if (confirmado) {
    const { entrega } = confirmado
    const local =
      entrega.modalidad === 'local'
        ? locales.find((l) => l.id === entrega.localId)
        : undefined

    return (
      <div className="mx-auto max-w-[720px] px-16 py-32 md:px-32 md:py-48">
        <div className="rounded-[24px] border border-hoja/40 bg-white p-24 md:p-36">
          <h1 className="mb-16 text-[length:var(--text-titulo)] font-bold text-hoja">
            Pedido confirmado
          </h1>
          <p className="mb-24 text-[length:var(--text-cuerpo)] text-cacao-suave">
            Gracias, {entrega.nombreCompleto}. Hemos registrado tu pedido en
            cocina.
          </p>

          {codigoPedido && (
            <p className="mb-20 rounded-[12px] bg-oro/25 px-16 py-14 text-[length:var(--text-subtitulo)] font-bold text-cacao">
              Código de pedido: {codigoPedido}
            </p>
          )}

          <dl className="space-y-12 text-[length:var(--text-cuerpo)]">
            <div>
              <dt className="font-semibold text-cacao">Cliente</dt>
              <dd className="text-cacao-suave">{entrega.nombreCompleto}</dd>
            </div>
            <div>
              <dt className="font-semibold text-cacao">Documento</dt>
              <dd className="text-cacao-suave">
                {entrega.tipoDocumento} {entrega.numeroDocumento}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-cacao">Modalidad</dt>
              <dd className="text-cacao-suave">
                {entrega.modalidad === 'local'
                  ? 'Estoy en local'
                  : 'Delivery'}
              </dd>
            </div>
            {entrega.modalidad === 'local' ? (
              <>
                <div>
                  <dt className="font-semibold text-cacao">Sede</dt>
                  <dd className="text-cacao-suave">
                    {local?.nombre ?? entrega.localId}
                  </dd>
                </div>
              </>
            ) : (
              <>
                <div>
                  <dt className="font-semibold text-cacao">Dirección</dt>
                  <dd className="text-cacao-suave">{entrega.direccion}</dd>
                </div>
                {entrega.referencia && (
                  <div>
                    <dt className="font-semibold text-cacao">Referencia</dt>
                    <dd className="text-cacao-suave">{entrega.referencia}</dd>
                  </div>
                )}
                <div>
                  <dt className="font-semibold text-cacao">Teléfono / WhatsApp</dt>
                  <dd className="text-cacao-suave">{entrega.telefono}</dd>
                </div>
              </>
            )}
            <div>
              <dt className="mb-8 font-semibold text-cacao">Platos</dt>
              <dd>
                <ul className="space-y-6">
                  {confirmado.lineas.map(({ plato, cantidad }) => (
                    <li
                      key={plato.id}
                      className="flex justify-between text-cacao-suave"
                    >
                      <span>
                        {cantidad}× {plato.nombre}
                      </span>
                      <span>S/ {(plato.precio * cantidad).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            {entrega.notasCocina && (
              <div>
                <dt className="font-semibold text-cacao">Notas para cocina</dt>
                <dd className="text-cacao-suave">{entrega.notasCocina}</dd>
              </div>
            )}
            <div className="border-t border-arena-oscura pt-12">
              <dt className="font-semibold text-cacao">Total</dt>
              <dd className="text-[length:var(--text-subtitulo)] font-bold text-terracota">
                S/ {confirmado.subtotal.toFixed(2)}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={iniciarNuevoPedido}
            className="mt-28 w-full rounded-full bg-cacao px-24 py-14 text-[length:var(--text-cuerpo)] font-semibold text-arena hover:bg-cacao-suave"
          >
            Iniciar un nuevo pedido
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[900px] px-16 py-32 md:px-32 md:py-48">
      <h1 className="mb-8 text-[length:var(--text-display)] font-bold text-cacao">
        Mi pedido
      </h1>

      {carritoDesincronizado ? (
        <div
          className="mb-32 rounded-[16px] border border-terracota/40 bg-terracota/10 p-20 text-[length:var(--text-cuerpo)] text-cacao"
          role="alert"
        >
          <p className="mb-12">
            Hay platos guardados en el carrito que ya no coinciden con la carta
            actual (por ejemplo, tras conectar o desconectar la API). Vacía el
            carrito y vuelve a agregarlos desde la carta.
          </p>
          <div className="flex flex-wrap gap-12">
            <button
              type="button"
              className="rounded-full bg-cacao px-20 py-10 text-[length:var(--text-pequeno)] font-semibold text-arena hover:bg-cacao-suave"
              onClick={() => pedido.vaciarCarrito()}
            >
              Vaciar carrito
            </button>
            <Link
              to="/carta"
              className="inline-flex items-center rounded-full border border-cacao px-20 py-10 text-[length:var(--text-pequeno)] font-semibold text-cacao hover:bg-arena-oscura/40"
            >
              Ir a la carta
            </Link>
          </div>
        </div>
      ) : lineas.length === 0 ? (
        <p className="mb-32 text-[length:var(--text-cuerpo)] text-cacao-suave">
          Tu pedido está vacío.{' '}
          <Link to="/carta" className="font-semibold text-terracota hover:underline">
            Ir a la carta
          </Link>
        </p>
      ) : (
        <ul className="mb-32 space-y-16">
          {lineas.map(({ plato, cantidad }) => (
            <li
              key={plato.id}
              className="flex flex-wrap items-center gap-12 rounded-[16px] border border-arena-oscura bg-white p-16 md:gap-20 md:p-20"
            >
              <img
                src={plato.imagen}
                alt=""
                className="h-56 w-56 rounded-[12px] object-cover md:h-64 md:w-64"
                width={64}
                height={64}
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-cacao">{plato.nombre}</p>
                <p className="text-[length:var(--text-pequeno)] text-cacao-suave">
                  S/ {plato.precio.toFixed(2)} c/u
                </p>
              </div>
              <div className="flex items-center gap-8">
                <button
                  type="button"
                  aria-label={`Quitar uno de ${plato.nombre}`}
                  className="flex h-36 w-36 items-center justify-center rounded-full border border-arena-oscura text-lg font-bold"
                  onClick={() =>
                    pedido.actualizarCantidad(plato.id, cantidad - 1)
                  }
                >
                  −
                </button>
                <span className="min-w-24 text-center font-semibold">
                  {cantidad}
                </span>
                <button
                  type="button"
                  aria-label={`Agregar uno de ${plato.nombre}`}
                  className="flex h-36 w-36 items-center justify-center rounded-full border border-arena-oscura text-lg font-bold"
                  onClick={() =>
                    pedido.actualizarCantidad(plato.id, cantidad + 1)
                  }
                >
                  +
                </button>
              </div>
              <p className="w-full text-right font-bold text-terracota sm:w-auto">
                S/ {(plato.precio * cantidad).toFixed(2)}
              </p>
              <button
                type="button"
                className="w-full text-[length:var(--text-pequeno)] text-cacao-suave underline sm:w-auto"
                onClick={() => pedido.eliminarPlato(plato.id)}
              >
                Eliminar
              </button>
            </li>
          ))}
          <li className="flex justify-end border-t border-arena-oscura pt-16 text-[length:var(--text-subtitulo)] font-bold text-cacao">
            Subtotal:{' '}
            <span className="ml-8 text-terracota">
              S/ {subtotal.toFixed(2)}
            </span>
          </li>
        </ul>
      )}

      <form onSubmit={manejarConfirmar} className="space-y-28" noValidate>
        <section className="rounded-[20px] border border-arena-oscura bg-white p-20 md:p-28">
          <h2 className="mb-20 text-[length:var(--text-subtitulo)] font-semibold text-cacao">
            Datos del cliente
          </h2>
          <div className="grid gap-16 md:grid-cols-2">
            <label className="flex flex-col gap-8 md:col-span-2">
              <span className="text-[length:var(--text-pequeno)] font-medium text-cacao">
                Nombre completo
              </span>
              <input
                type="text"
                required
                minLength={3}
                value={pedido.nombreCompleto}
                onChange={(e) => pedido.setNombreCompleto(e.target.value)}
                className="rounded-[12px] border border-arena-oscura bg-arena/40 px-14 py-12"
                autoComplete="name"
              />
            </label>
            <label className="flex flex-col gap-8">
              <span className="text-[length:var(--text-pequeno)] font-medium text-cacao">
                Tipo de documento
              </span>
              <select
                value={pedido.tipoDocumento}
                onChange={(e) => {
                  pedido.setTipoDocumento(e.target.value as 'DNI' | 'CE')
                  pedido.setNumeroDocumento('')
                }}
                className="rounded-[12px] border border-arena-oscura bg-arena/40 px-14 py-12"
              >
                <option value="DNI">DNI</option>
                <option value="CE">CE</option>
              </select>
            </label>
            <label className="flex flex-col gap-8">
              <span className="text-[length:var(--text-pequeno)] font-medium text-cacao">
                Número de documento
              </span>
              <input
                type="text"
                inputMode={pedido.tipoDocumento === 'DNI' ? 'numeric' : 'text'}
                value={pedido.numeroDocumento}
                onChange={(e) => manejarCambioDocumento(e.target.value)}
                className="rounded-[12px] border border-arena-oscura bg-arena/40 px-14 py-12 uppercase"
                autoComplete="off"
              />
            </label>
          </div>
        </section>

        <section className="rounded-[20px] border border-arena-oscura bg-white p-20 md:p-28">
          <h2 className="mb-16 text-[length:var(--text-subtitulo)] font-semibold text-cacao">
            ¿Cómo recibes tu pedido?
          </h2>
          <div
            role="tablist"
            aria-label="Modalidad del pedido"
            className="mb-20 flex flex-wrap gap-8"
          >
            <button
              type="button"
              role="tab"
              id="tab-local"
              aria-selected={pedido.modalidad === 'local'}
              aria-controls="panel-modalidad"
              className={[
                'rounded-full px-20 py-12 text-[length:var(--text-cuerpo)] font-semibold',
                pedido.modalidad === 'local'
                  ? 'bg-cacao text-arena'
                  : 'border border-arena-oscura text-cacao',
              ].join(' ')}
              onClick={() => pedido.setModalidad('local')}
            >
              Estoy en local
            </button>
            <button
              type="button"
              role="tab"
              id="tab-delivery"
              aria-selected={pedido.modalidad === 'delivery'}
              aria-controls="panel-modalidad"
              className={[
                'rounded-full px-20 py-12 text-[length:var(--text-cuerpo)] font-semibold',
                pedido.modalidad === 'delivery'
                  ? 'bg-cacao text-arena'
                  : 'border border-arena-oscura text-cacao',
              ].join(' ')}
              onClick={() => pedido.setModalidad('delivery')}
            >
              Delivery
            </button>
          </div>

          <div id="panel-modalidad" role="tabpanel" className="grid gap-16">
            {pedido.modalidad === 'local' ? (
              <>
                <label className="flex flex-col gap-8">
                  <span className="text-[length:var(--text-pequeno)] font-medium">
                    Sede
                  </span>
                  <select
                    value={pedido.localId}
                    onChange={(e) => pedido.setLocalId(e.target.value)}
                    className="rounded-[12px] border border-arena-oscura bg-arena/40 px-14 py-12"
                    required
                  >
                    <option value="">Selecciona un local</option>
                    {locales.map((local) => (
                      <option key={local.id} value={local.id}>
                        {local.nombre}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <>
                <label className="flex flex-col gap-8">
                  <span className="text-[length:var(--text-pequeno)] font-medium">
                    Dirección de entrega
                  </span>
                  <input
                    type="text"
                    value={pedido.direccion}
                    onChange={(e) => pedido.setDireccion(e.target.value)}
                    className="rounded-[12px] border border-arena-oscura bg-arena/40 px-14 py-12"
                    required
                  />
                </label>
                <label className="flex flex-col gap-8">
                  <span className="text-[length:var(--text-pequeno)] font-medium">
                    Referencia (opcional)
                  </span>
                  <input
                    type="text"
                    value={pedido.referencia}
                    onChange={(e) => pedido.setReferencia(e.target.value)}
                    className="rounded-[12px] border border-arena-oscura bg-arena/40 px-14 py-12"
                  />
                </label>
                <label className="flex flex-col gap-8">
                  <span className="text-[length:var(--text-pequeno)] font-medium">
                    Teléfono / WhatsApp
                  </span>
                  <input
                    type="tel"
                    value={pedido.telefono}
                    onChange={(e) => pedido.setTelefono(e.target.value)}
                    className="rounded-[12px] border border-arena-oscura bg-arena/40 px-14 py-12"
                    required
                  />
                </label>
              </>
            )}
          </div>
        </section>

        <label className="flex flex-col gap-8 rounded-[20px] border border-arena-oscura bg-white p-20 md:p-28">
          <span className="text-[length:var(--text-subtitulo)] font-semibold text-cacao">
            Notas para cocina (opcional)
          </span>
          <textarea
            rows={3}
            value={pedido.notasCocina}
            onChange={(e) => pedido.setNotasCocina(e.target.value)}
            className="rounded-[12px] border border-arena-oscura bg-arena/40 px-14 py-12"
            placeholder="Ej.: sin ají, cubiertos para dos…"
          />
        </label>

        {error && (
          <p
            className="rounded-[12px] bg-terracota/15 px-16 py-12 text-[length:var(--text-cuerpo)] text-terracota"
            role="alert"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-full bg-oro px-24 py-16 text-[length:var(--text-cuerpo)] font-bold text-cacao hover:bg-oro-claro disabled:opacity-50"
          disabled={lineas.length === 0 || enviando}
        >
          {enviando ? 'Enviando pedido…' : 'Confirmar pedido'}
        </button>
      </form>
    </div>
  )
}
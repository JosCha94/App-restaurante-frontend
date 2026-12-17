import { useCallback, useState } from 'react'
import type { Plato } from '../types/pedido'
import { usePedido } from '../context/PedidoContext'

interface PlatoCardProps {
  plato: Plato
}

/**
 * Tarjeta de un plato en la carta: precio, overlay con detalle (hover/foco/móvil)
 * y botón que agrega el ítem al contexto global del pedido.
 */
export function PlatoCard({ plato }: PlatoCardProps) {
  const { agregarPlato } = usePedido()
  const [detalleVisible, setDetalleVisible] = useState(false)
  const [confirmacion, setConfirmacion] = useState(false)

  const mostrarDetalle = useCallback(() => setDetalleVisible(true), [])
  const ocultarDetalle = useCallback(() => setDetalleVisible(false), [])

  /** Agrega una unidad al carrito y muestra feedback «¡Agregado!» unos segundos. */
  const manejarAgregar = () => {
    agregarPlato(plato.id)
    setConfirmacion(true)
    window.setTimeout(() => setConfirmacion(false), 1800)
  }

  return (
    <article
      tabIndex={0}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[16px] border border-arena-oscura bg-white shadow-sm transition-shadow hover:shadow-md md:rounded-[20px]"
      onMouseEnter={mostrarDetalle}
      onMouseLeave={ocultarDetalle}
      onFocus={mostrarDetalle}
      onBlur={ocultarDetalle}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={plato.imagen}
          alt={plato.nombre}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-12 top-12 rounded-full bg-cacao/85 px-12 py-6 text-[length:var(--text-pequeno)] font-medium text-arena">
          {plato.categoria}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-12 p-16 md:p-20">
        <div className="flex items-start justify-between gap-12">
          <h3 className="text-[length:var(--text-subtitulo)] font-semibold leading-tight text-cacao">
            {plato.nombre}
          </h3>
          <p className="shrink-0 text-[length:var(--text-subtitulo)] font-bold text-terracota">
            S/ {plato.precio.toFixed(2)}
          </p>
        </div>

        <p className="line-clamp-2 text-[length:var(--text-pequeno)] text-cacao-suave">
          {plato.descripcion}
        </p>

        <button
          type="button"
          className="self-start rounded-full border border-arena-oscura px-14 py-8 text-[length:var(--text-pequeno)] font-medium text-cacao-suave md:hidden"
          aria-expanded={detalleVisible}
          onClick={() => setDetalleVisible((v) => !v)}
        >
          {detalleVisible ? 'Ocultar detalle' : 'Ver detalle de carta'}
        </button>

        <button
          type="button"
          onClick={manejarAgregar}
          className={[
            'mt-auto z-2 w-full rounded-full px-16 py-12 text-[length:var(--text-cuerpo)] font-semibold transition-colors',
            confirmacion
              ? 'bg-hoja text-white'
              : 'bg-oro text-cacao hover:bg-oro-claro',
          ].join(' ')}
        >
          {confirmacion ? '¡Agregado!' : 'Agregar a Mi pedido'}
        </button>
      </div>

      <div
        className={[
          'absolute md:z-1 inset-0 flex flex-col justify-end bg-cacao/90 p-16 pb-75 text-arena transition-opacity duration-200 md:p-24 md:pb-85',
          detalleVisible ? 'opacity-100' : 'pointer-events-none opacity-0',
        ].join(' ')}
        aria-hidden={!detalleVisible}
      >
        <p className="mb-8 text-[length:var(--text-subtitulo)] font-semibold">
          {plato.nombre}
        </p>
        <p className="mb-8 text-[length:var(--text-pequeno)] leading-relaxed">
          {plato.descripcion}
        </p>
        <p className="mb-4 text-[length:var(--text-pequeno)]">
          <strong>Ingredientes: </strong>
          {plato.ingredientes.join(', ')}.
        </p>
        <p className="mb-4 text-[length:var(--text-pequeno)]">
          <strong>Porción: </strong>
          {plato.porcion}
        </p>
        {plato.alergenos && plato.alergenos.length > 0 && (
          <p className="text-[length:var(--text-pequeno)] text-oro-claro">
            <strong>Alérgenos: </strong>
            {plato.alergenos.join(', ')}
          </p>
        )}
      </div>
    </article>
  )
}
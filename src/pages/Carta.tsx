import { useMemo, useState } from 'react'
import { PlatoCard } from '../components/PlatoCard'
import {
  categoriasFiltro,
  type FiltroCategoria,
} from '../data/platos'
import {
  useContenidoPublico,
  usePlatosPublicos,
} from '../hooks/useDatosPublicos'

/** Listado de platos con filtro por categoría conectado a GET /platos. */
export function Carta() {
  const { contenido } = useContenidoPublico('carta')
  const { datos: platos } = usePlatosPublicos()
  const [categoriaActiva, setCategoriaActiva] =
    useState<FiltroCategoria>('Todas')

  const introduccion =
    typeof contenido.introduccion === 'string'
      ? contenido.introduccion
      : 'Filtra por categoría y pasa el cursor o el foco sobre cada plato para ver el detalle de carta física. En móvil, usa el botón «Ver detalle de carta».'

  /** Platos visibles según el botón de categoría activo. */
  const platosFiltrados = useMemo(() => {
    if (categoriaActiva === 'Todas') return platos
    return platos.filter((p) => p.categoria === categoriaActiva)
  }, [categoriaActiva, platos])

  return (
    <div className="mx-auto max-w-[1200px] px-16 py-32 md:px-32 md:py-48">
      <h1 className="mb-8 text-[length:var(--text-display)] font-bold text-cacao">
        Carta
      </h1>
      <p className="mb-24 max-w-[640px] text-[length:var(--text-cuerpo)] text-cacao-suave md:mb-32">
        {introduccion}
      </p>

      <div
        className="mb-24 flex flex-wrap gap-8 md:mb-32 md:gap-12"
        role="group"
        aria-label="Filtrar por categoría"
      >
        {categoriasFiltro.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoriaActiva(cat)}
            className={[
              'rounded-full px-16 py-10 text-[length:var(--text-pequeno)] font-semibold transition-colors md:px-20 md:py-12 md:text-[length:var(--text-cuerpo)]',
              categoriaActiva === cat
                ? 'bg-cacao text-arena'
                : 'border border-arena-oscura bg-white text-cacao hover:bg-arena-oscura/50',
            ].join(' ')}
            aria-pressed={categoriaActiva === cat}
          >
            {cat}
          </button>
        ))}
      </div>

      <ul className="grid gap-20 sm:grid-cols-2 md:gap-28 lg:grid-cols-3">
        {platosFiltrados.map((plato) => (
          <li key={plato.id}>
            <PlatoCard plato={plato} />
          </li>
        ))}
      </ul>

      {platosFiltrados.length === 0 && (
        <p className="text-center text-[length:var(--text-cuerpo)] text-cacao-suave">
          No hay platos en esta categoría.
        </p>
      )}
    </div>
  )
}
import { Link } from 'react-router-dom'
import { MisionVision } from '../components/MisionVision'
import { platos } from '../data/platos'

/** Platos mostrados en la galería de la portada (selección fija por id). */
const destacados = platos.filter((p) =>
  ['fon-1', 'ent-3', 'pos-1', 'beb-1', 'fon-2', 'ent-1'].includes(p.id),
)

/** Página de inicio: presentación, misión/visión breve y galería de platos. */
export function Home() {
  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-cacao text-arena">
        <div className="mx-auto grid max-w-[1200px] items-center gap-24 px-16 py-32 md:grid-cols-2 md:gap-48 md:px-32 md:py-56">
          <div>
            <p className="mb-12 text-[length:var(--text-pequeno)] font-semibold uppercase tracking-wider text-oro-claro">
              Gastronomía peruana
            </p>
            <h1 className="mb-16 text-[length:var(--text-display)] font-bold leading-tight">
              Sabor del Valle
            </h1>
            <p className="mb-24 max-w-[540px] text-[length:var(--text-cuerpo)] text-arena/90">
              Desde 2012 celebramos la cocina criolla y sus fusiones con ingredientes
              frescos, recetas de familia y un equipo que cocina con el corazón.
              Visítanos en cualquiera de nuestros locales o arma tu pedido en línea.
            </p>
            <div className="flex flex-wrap gap-12">
              <Link
                to="/carta"
                className="rounded-full bg-oro px-24 py-14 text-[length:var(--text-cuerpo)] font-semibold text-cacao hover:bg-oro-claro"
              >
                Ver carta
              </Link>
              <Link
                to="/locales"
                className="rounded-full border border-arena/40 px-24 py-14 text-[length:var(--text-cuerpo)] font-semibold text-arena hover:bg-arena/10"
              >
                Ubicar un local
              </Link>
            </div>
          </div>
          <figure className="relative">
            <img
              src="/imagenes/mas.avif"
              alt="Mesa servida con platos peruanos"
              className="aspect-[4/3] w-full rounded-[24px] object-cover shadow-2xl md:rounded-[32px]"
            />
            <img
              src="/imagenes/logo.avif"
              alt=""
              className="absolute -bottom-16 -left-8 h-72 w-72 rounded-full border-4 border-arena object-cover shadow-lg md:-bottom-24 md:h-96 md:w-96"
            />
          </figure>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-16 py-32 md:px-32 md:py-48">
        <div className="mb-24 flex flex-col gap-12 md:mb-32 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-[length:var(--text-titulo)] font-bold text-cacao">
              Misión, visión y más
            </h2>
            <p className="mt-8 max-w-[560px] text-[length:var(--text-cuerpo)] text-cacao-suave">
              Conoce lo que nos mueve cada día en la cocina y en el salón.
            </p>
          </div>
          <Link
            to="/nosotros"
            className="text-[length:var(--text-cuerpo)] font-semibold text-terracota hover:underline"
          >
            Leer nuestra historia →
          </Link>
        </div>
        <MisionVision compacto />
      </section>

      <section className="bg-arena-oscura/40 px-16 py-32 md:px-32 md:py-48">
        <div className="mx-auto max-w-[1200px]">
          <h2 className="mb-8 text-[length:var(--text-titulo)] font-bold text-cacao">
            Platos que enamoran
          </h2>
          <p className="mb-24 text-[length:var(--text-cuerpo)] text-cacao-suave md:mb-32">
            Un vistazo a lo que sale de nuestra cocina cada día.
          </p>
          <ul className="grid grid-cols-2 gap-12 sm:gap-16 md:grid-cols-3 md:gap-24">
            {destacados.map((plato) => (
              <li key={plato.id} className="overflow-hidden rounded-[16px] bg-white shadow-sm md:rounded-[20px]">
                <img
                  src={plato.imagen}
                  alt={plato.nombre}
                  className="aspect-square w-full object-cover"
                  loading="lazy"
                />
                <p className="px-12 py-10 text-center text-[length:var(--text-pequeno)] font-medium text-cacao md:px-16 md:py-12 md:text-[length:var(--text-cuerpo)]">
                  {plato.nombre}
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-24 text-center">
            <Link
              to="/carta"
              className="inline-block rounded-full bg-terracota px-28 py-14 text-[length:var(--text-cuerpo)] font-semibold text-white hover:opacity-90"
            >
              Explorar carta completa
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
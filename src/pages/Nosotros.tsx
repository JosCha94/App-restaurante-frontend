import { MisionVision } from '../components/MisionVision'
import { useContenidoPublico, useEquipoPublico } from '../hooks/useDatosPublicos'
import { resolverBannerNosotros } from '../utils/contenidoBanner'

/** Valores por defecto del banner si la API y hero legado no aportan datos. */
const BANNER_DEFECTO = {
  titulo: 'Nuestra historia',
  texto:
    'Sabor del Valle nació en un pequeño local de Barranco, donde la familia Ríos servía causas y ajíes de gallina con recetas heredadas de sus abuelos.\n\nHoy contamos con tres sedes en Lima, pero seguimos cocinando como el primer día: fuego vivo, porciones generosas y un equipo que trata a cada comensal como invitado de casa.',
  imagenUrl: '/imagenes/mas.avif',
}

/** Historia del restaurante con contenido desde GET /contenido/nosotros. */
export function Nosotros() {
  const { contenido } = useContenidoPublico('nosotros')
  const { datos: equipo } = useEquipoPublico()

  const banner = resolverBannerNosotros(contenido, BANNER_DEFECTO)

  const parrafos = banner.texto
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

  const mv = contenido.misionVision as
    | { mision?: string; vision?: string }
    | undefined

  return (
    <div>
      <header className="bg-cacao-suave text-arena">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-24 px-16 py-32 md:flex-row md:items-center md:gap-48 md:px-32 md:py-48">
          <div className="flex-1">
            <h1 className="mb-16 text-[length:var(--text-display)] font-bold">
              {banner.titulo}
            </h1>
            {parrafos.map((parrafo, indice) => (
              <p
                key={indice}
                className={[
                  'text-[length:var(--text-cuerpo)] leading-relaxed text-arena/95',
                  indice > 0 ? 'mt-12' : '',
                ].join(' ')}
              >
                {parrafo}
              </p>
            ))}
          </div>
          <img
            src={banner.imagenUrl}
            alt="Interior acogedor del restaurante"
            className="aspect-[4/3] w-full flex-1 rounded-[20px] object-cover md:max-w-[480px] md:rounded-[28px]"
          />
        </div>
      </header>

      <section className="mx-auto max-w-[1200px] px-16 py-32 md:px-32 md:py-48">
        <h2 className="mb-24 text-[length:var(--text-titulo)] font-bold text-cacao md:mb-32">
          Nuestro equipo
        </h2>
        <ul className="grid gap-20 sm:grid-cols-2 md:gap-28 lg:grid-cols-2">
          {equipo.map((persona) => (
            <li
              key={persona.id}
              className="flex gap-16 rounded-[20px] border border-arena-oscura bg-white p-20 md:gap-24 md:p-28"
            >
              <img
                src={persona.foto}
                alt={persona.nombre}
                className="h-80 w-80 shrink-0 rounded-full object-cover md:h-[100px] md:w-[100px]"
                width={100}
                height={100}
              />
              <div>
                <h3 className="text-[length:var(--text-subtitulo)] font-semibold text-cacao">
                  {persona.nombre}
                </h3>
                <p className="mb-8 text-[length:var(--text-pequeno)] font-medium text-terracota">
                  {persona.cargo}
                </p>
                <p className="text-[length:var(--text-cuerpo)] text-cacao-suave">
                  {persona.descripcion}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-arena-oscura/35 px-16 py-32 md:px-32 md:py-48">
        <div className="mx-auto max-w-[1200px]">
          <h2 className="mb-24 text-[length:var(--text-titulo)] font-bold text-cacao md:mb-32">
            Misión y visión
          </h2>
          <MisionVision
            mision={mv?.mision}
            vision={mv?.vision}
            misionExtendida={mv?.mision}
            visionExtendida={mv?.vision}
          />
        </div>
      </section>
    </div>
  )
}
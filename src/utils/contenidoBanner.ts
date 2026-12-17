/**
 * Utilidades compartidas para el bloque JSON contenido.banner (home, nosotros).
 */
import type { ContenidoBanner } from '../types/admin'

type CampoBannerFormulario = {
  ruta: string[]
  etiqueta: string
  multilinea?: boolean
}

/** Campos del banner en la página de inicio. */
export const CAMPOS_BANNER_PRINCIPAL: CampoBannerFormulario[] = [
  { ruta: ['banner', 'titulo'], etiqueta: 'Título' },
  { ruta: ['banner', 'subtitulo'], etiqueta: 'Subtítulo' },
  { ruta: ['banner', 'texto'], etiqueta: 'Texto (opcional)' },
  { ruta: ['banner', 'imagenUrl'], etiqueta: 'URL imagen' },
  { ruta: ['banner', 'ctaTexto'], etiqueta: 'Texto botón (opcional)' },
  { ruta: ['banner', 'ctaEnlace'], etiqueta: 'Enlace botón (opcional)' },
]

/** Campos del banner en nosotros: título, historia e imagen únicamente. */
export const CAMPOS_BANNER_NOSOTROS: CampoBannerFormulario[] = [
  { ruta: ['banner', 'titulo'], etiqueta: 'Título' },
  {
    ruta: ['banner', 'subtitulo'],
    etiqueta: 'Texto',
    multilinea: true,
  },
  { ruta: ['banner', 'imagenUrl'], etiqueta: 'URL imagen' },
]

/** Forma legada del hero en la página nosotros antes de usar banner. */
interface HeroLegadoNosotros {
  titulo?: string
  parrafo?: string
  imagenUrl?: string
}

/**
 * Indica si el JSON ya incluye un objeto banner utilizable.
 */
function tieneObjetoBanner(contenido: Record<string, unknown>): boolean {
  const banner = contenido.banner
  return Boolean(banner && typeof banner === 'object' && !Array.isArray(banner))
}

/**
 * Migra hero → banner en cliente al cargar nosotros (datos antiguos sin banner).
 */
export function normalizarContenidoNosotros(
  contenido: Record<string, unknown>,
): Record<string, unknown> {
  if (tieneObjetoBanner(contenido)) {
    return contenido
  }
  const hero = contenido.hero as HeroLegadoNosotros | undefined
  if (!hero || typeof hero !== 'object') {
    return contenido
  }
  return {
    ...contenido,
    banner: {
      titulo: hero.titulo ?? '',
      subtitulo: hero.parrafo ?? '',
      imagenUrl: hero.imagenUrl ?? '/imagenes/mas.avif',
    },
  }
}

/**
 * Lee banner público priorizando contenido.banner y cayendo a hero legado.
 */
/** Banner reducido mostrado en la cabecera de /nosotros. */
export interface BannerNosotrosPublico {
  titulo: string
  texto: string
  imagenUrl: string
}

/**
 * Lee banner público de nosotros (sin CTA ni campos extra de home).
 */
export function resolverBannerNosotros(
  contenido: Record<string, unknown>,
  defectos: BannerNosotrosPublico,
): BannerNosotrosPublico {
  const hero = contenido.hero as HeroLegadoNosotros | undefined
  const banner = contenido.banner as Partial<ContenidoBanner> | undefined

  return {
    titulo: banner?.titulo ?? hero?.titulo ?? defectos.titulo,
    texto: banner?.subtitulo ?? hero?.parrafo ?? defectos.texto,
    imagenUrl:
      banner?.imagenUrl ?? hero?.imagenUrl ?? defectos.imagenUrl,
  }
}
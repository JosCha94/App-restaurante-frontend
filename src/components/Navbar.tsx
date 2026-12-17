import { useMemo, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { usePedido } from '../context/PedidoContext'
import { useContenidoPublico } from '../hooks/useDatosPublicos'

/** Rutas por defecto si el CMS de header no responde. */
const enlacesRespaldo = [
  { to: '/', etiqueta: 'Inicio' },
  { to: '/nosotros', etiqueta: 'Nosotros' },
  { to: '/locales', etiqueta: 'Locales' },
  { to: '/carta', etiqueta: 'Carta' },
  { to: '/mi-pedido', etiqueta: 'Mi pedido' },
] as const

/**
 * Cabecera sticky con menú desde GET /contenido/header y contador de carrito.
 */
export function Navbar() {
  const { totalPlatos } = usePedido()
  const { contenido } = useContenidoPublico('header')
  const [menuAbierto, setMenuAbierto] = useState(false)

  const botonPedido = (contenido.botonPedido as
    | { texto?: string; ruta?: string }
    | undefined) ?? { texto: 'Mi pedido', ruta: '/mi-pedido' }

  const enlaces = useMemo((): Array<{ to: string; etiqueta: string }> => {
    const cms = contenido.enlaces
    if (!Array.isArray(cms) || cms.length === 0) {
      return enlacesRespaldo.map((e) => ({ ...e }))
    }
    const parseados = cms
      .map((item) => {
        if (!item || typeof item !== 'object') {
          return null
        }
        const registro = item as Record<string, unknown>
        const ruta = typeof registro.ruta === 'string' ? registro.ruta : null
        const texto = typeof registro.texto === 'string' ? registro.texto : null
        if (!ruta || !texto) {
          return null
        }
        return { to: ruta, etiqueta: texto }
      })
      .filter((e): e is { to: string; etiqueta: string } => e !== null)
    const lista: Array<{ to: string; etiqueta: string }> =
      parseados.length > 0
        ? parseados
        : enlacesRespaldo.map((e) => ({ ...e }))
    const rutaPedido = botonPedido.ruta ?? '/mi-pedido'
    if (!lista.some((e) => e.to === rutaPedido)) {
      lista.push({
        to: rutaPedido,
        etiqueta: botonPedido.texto ?? 'Mi pedido',
      })
    }
    return lista
  }, [contenido, botonPedido])

  const logoUrl =
    typeof contenido.logoUrl === 'string'
      ? contenido.logoUrl
      : '/imagenes/logo.avif'

  /** Estilos del enlace según si la ruta actual coincide (NavLink de React Router). */
  const claseEnlace = ({ isActive }: { isActive: boolean }) =>
    [
      'block rounded-full px-16 py-10 text-[length:var(--text-cuerpo)] font-medium transition-colors',
      isActive
        ? 'bg-oro text-cacao'
        : 'text-cacao hover:bg-arena-oscura/80',
    ].join(' ')

  return (
    <header className="sticky top-0 z-50 border-b border-arena-oscura bg-arena/95 backdrop-blur-sm">
      <nav
        className="mx-auto flex max-w-[1200px] items-center justify-between gap-12 px-16 py-12 md:px-32 md:py-16"
        aria-label="Principal"
      >
        <Link
          to="/"
          className="flex shrink-0 items-center gap-12"
          onClick={() => setMenuAbierto(false)}
        >
          <img
            src={logoUrl}
            alt="Logo Sabor del Valle"
            className="h-40 w-40 rounded-full object-cover md:h-48 md:w-48"
            width={48}
            height={48}
          />
          <span className="hidden text-[length:var(--text-subtitulo)] font-semibold text-cacao sm:inline">
            Sabor del Valle
          </span>
        </Link>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-full border border-arena-oscura px-14 py-10 text-[length:var(--text-pequeno)] font-semibold text-cacao md:hidden"
          aria-expanded={menuAbierto}
          aria-controls="menu-principal"
          onClick={() => setMenuAbierto((v) => !v)}
        >
          {menuAbierto ? 'Cerrar' : 'Menú'}
        </button>

        <ul
          id="menu-principal"
          className={[
            'absolute left-0 right-0 top-full flex flex-col gap-4 border-b border-arena-oscura bg-arena px-16 py-16 shadow-md md:static md:flex-row md:items-center md:border-0 md:bg-transparent md:p-0 md:shadow-none',
            menuAbierto ? 'flex' : 'hidden md:flex',
          ].join(' ')}
        >
          {enlaces.map(({ to, etiqueta }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={claseEnlace}
                onClick={() => setMenuAbierto(false)}
              >
                <span className="inline-flex items-center gap-8">
                  {etiqueta}
                  {to === '/mi-pedido' && totalPlatos > 0 && (
                    <span
                      className="inline-flex min-h-20 min-w-20 items-center justify-center rounded-full bg-terracota px-8 text-[length:var(--text-pequeno)] font-bold text-white"
                      aria-label={`${totalPlatos} platos en el pedido`}
                    >
                      {totalPlatos}
                    </span>
                  )}
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
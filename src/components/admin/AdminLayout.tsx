/**
 * Layout del panel administrativo: barra lateral, usuario y área de contenido.
 */
import { useState, type ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthAdmin } from '../../context/AuthAdminContext'
import type { RolCodigo } from '../../types/admin'

interface EnlaceAdmin {
  ruta: string
  etiqueta: string
  roles: RolCodigo[]
}

/** Menú lateral filtrado por permisos de cada rol. */
const enlacesAdmin: EnlaceAdmin[] = [
  { ruta: '/admin', etiqueta: 'Panel', roles: ['ADMIN'] },
  { ruta: '/admin/paginas', etiqueta: 'Páginas', roles: ['ADMIN', 'GESTOR_CONTENIDO'] },
  {
    ruta: '/admin/pedidos-local',
    etiqueta: 'Pedidos en local',
    roles: ['ADMIN', 'CAMARERO', 'COCINA'],
  },
  {
    ruta: '/admin/pedidos-delivery',
    etiqueta: 'Pedidos delivery',
    roles: ['ADMIN', 'DELIVERY'],
  },
  { ruta: '/admin/usuarios', etiqueta: 'Usuarios', roles: ['ADMIN'] },
  { ruta: '/admin/auditoria', etiqueta: 'Auditoría', roles: ['ADMIN'] },
]

interface AdminLayoutProps {
  children: ReactNode
}

/**
 * Envuelve las vistas internas del panel con navegación responsive.
 */
export function AdminLayout({ children }: AdminLayoutProps) {
  const { usuario, cerrarSesion, tieneRol } = useAuthAdmin()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const navegar = useNavigate()

  // Solo se muestran ítems que el rol actual puede ver
  const enlacesVisibles = enlacesAdmin.filter((enlace) =>
    tieneRol(...enlace.roles),
  )

  /**
   * Cierra sesión y lleva al usuario a la pantalla de login.
   */
  const manejarCerrarSesion = () => {
    cerrarSesion()
    navegar('/admin/login')
  }

  /** Clases del enlace lateral según ruta activa. */
  const claseNav = ({ isActive }: { isActive: boolean }) =>
    [
      'block rounded-[12px] px-16 py-12 text-[length:var(--text-cuerpo)] font-medium transition-colors',
      isActive
        ? 'bg-oro text-cacao'
        : 'text-arena/90 hover:bg-cacao-suave hover:text-arena',
    ].join(' ')

  return (
    <div className="flex min-h-screen flex-col bg-arena md:flex-row">
      <button
        type="button"
        className="flex items-center justify-between border-b border-cacao-suave bg-cacao px-16 py-14 text-arena md:hidden"
        aria-expanded={menuAbierto}
        onClick={() => setMenuAbierto((v) => !v)}
      >
        <span className="font-semibold">Menú admin</span>
        <span>{menuAbierto ? 'Cerrar' : 'Abrir'}</span>
      </button>

      <aside
        className={[
          'w-full shrink-0 border-r border-cacao-suave bg-cacao text-arena md:block md:w-[260px]',
          menuAbierto ? 'block' : 'hidden md:block',
        ].join(' ')}
      >
        <div className="flex flex-col gap-20 p-20 md:min-h-screen">
          <div>
            <p className="text-[length:var(--text-pequeno)] uppercase tracking-wide text-oro-claro">
              Administración
            </p>
            <p className="mt-8 text-[length:var(--text-subtitulo)] font-bold">
              Sabor del Valle
            </p>
          </div>

          <nav aria-label="Panel administrativo">
            <ul className="flex flex-col gap-6">
              {enlacesVisibles.map((enlace) => (
                <li key={enlace.ruta}>
                  <NavLink
                    to={enlace.ruta}
                    end={enlace.ruta === '/admin'}
                    className={claseNav}
                    onClick={() => setMenuAbierto(false)}
                  >
                    {enlace.etiqueta}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto space-y-12 border-t border-cacao-suave pt-16">
            {usuario && (
              <p className="text-[length:var(--text-pequeno)] text-arena/80">
                <span className="block font-semibold text-arena">
                  {usuario.nombres} {usuario.apellidos}
                </span>
                <span className="text-oro-claro">{usuario.rolCodigo}</span>
              </p>
            )}
            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="block text-[length:var(--text-pequeno)] text-oro-claro hover:underline"
            >
              Ver sitio público ↗
            </Link>
            <button
              type="button"
              onClick={manejarCerrarSesion}
              className="w-full rounded-full border border-arena/30 px-16 py-12 text-[length:var(--text-pequeno)] font-semibold hover:bg-cacao-suave"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 px-16 py-24 md:px-32 md:py-32">
        {children}
      </main>
    </div>
  )
}
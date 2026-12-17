/**
 * Contexto global de sesión del panel administrativo con persistencia en localStorage.
 */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  CLAVE_TOKEN_ADMIN,
  CLAVE_USUARIO_ADMIN,
  limpiarSesionAdmin,
} from '../services/api'
import type { RolCodigo, SesionAdmin, UsuarioAutenticado } from '../types/admin'

interface AuthAdminContextValue {
  token: string | null
  usuario: UsuarioAutenticado | null
  /** true cuando hay token y usuario válidos en memoria. */
  sesionActiva: boolean
  iniciarSesion: (sesion: SesionAdmin) => void
  cerrarSesion: () => void
  /** Comprueba si el usuario actual tiene alguno de los roles indicados. */
  tieneRol: (...roles: RolCodigo[]) => boolean
}

const AuthAdminContext = createContext<AuthAdminContextValue | null>(null)

/**
 * Lee token y usuario desde localStorage con manejo seguro de JSON corrupto.
 */
function leerSesionGuardada(): SesionAdmin | null {
  try {
    const token = localStorage.getItem(CLAVE_TOKEN_ADMIN)
    const rawUsuario = localStorage.getItem(CLAVE_USUARIO_ADMIN)
    if (!token || !rawUsuario) {
      return null
    }
    const usuario = JSON.parse(rawUsuario) as UsuarioAutenticado
    if (!usuario?.id || !usuario.rolCodigo) {
      return null
    }
    return { token, usuario }
  } catch {
    limpiarSesionAdmin()
    return null
  }
}

/**
 * Proveedor que envuelve las rutas /admin y expone autenticación a los hijos.
 */
export function AuthAdminProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<SesionAdmin | null>(leerSesionGuardada)

  /**
   * Guarda credenciales en estado y localStorage tras login exitoso.
   */
  const iniciarSesion = useCallback((nueva: SesionAdmin) => {
    localStorage.setItem(CLAVE_TOKEN_ADMIN, nueva.token)
    localStorage.setItem(CLAVE_USUARIO_ADMIN, JSON.stringify(nueva.usuario))
    setSesion(nueva)
  }, [])

  /**
   * Borra la sesión local y limpia el almacenamiento del navegador.
   */
  const cerrarSesion = useCallback(() => {
    limpiarSesionAdmin()
    setSesion(null)
  }, [])

  /**
   * Verifica pertenencia a uno de los roles permitidos para una ruta.
   */
  const tieneRol = useCallback(
    (...roles: RolCodigo[]) => {
      if (!sesion?.usuario) {
        return false
      }
      return roles.includes(sesion.usuario.rolCodigo)
    },
    [sesion],
  )

  const value = useMemo<AuthAdminContextValue>(
    () => ({
      token: sesion?.token ?? null,
      usuario: sesion?.usuario ?? null,
      sesionActiva: Boolean(sesion?.token && sesion.usuario),
      iniciarSesion,
      cerrarSesion,
      tieneRol,
    }),
    [sesion, iniciarSesion, cerrarSesion, tieneRol],
  )

  return (
    <AuthAdminContext.Provider value={value}>
      {children}
    </AuthAdminContext.Provider>
  )
}

/**
 * Hook de acceso al contexto de autenticación administrativa.
 */
export function useAuthAdmin(): AuthAdminContextValue {
  const ctx = useContext(AuthAdminContext)
  if (!ctx) {
    throw new Error('useAuthAdmin debe usarse dentro de AuthAdminProvider')
  }
  return ctx
}

/**
 * Devuelve la ruta inicial del panel según el rol del usuario.
 */
export function rutaInicialPorRol(rol: RolCodigo): string {
  switch (rol) {
    case 'ADMIN':
      return '/admin'
    case 'GESTOR_CONTENIDO':
      return '/admin/paginas'
    case 'CAMARERO':
    case 'COCINA':
      return '/admin/pedidos-local'
    case 'DELIVERY':
      return '/admin/pedidos-delivery'
    default:
      return '/admin/login'
  }
}
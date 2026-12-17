/**
 * Guard de rutas del panel: exige sesión y opcionalmente roles concretos.
 */
import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import {
  rutaInicialPorRol,
  useAuthAdmin,
} from '../../context/AuthAdminContext'
import type { RolCodigo } from '../../types/admin'

interface RutaProtegidaAdminProps {
  /** Contenido a renderizar si el usuario cumple los requisitos. */
  children: ReactNode
  /** Si se define, el usuario debe tener al menos uno de estos roles. */
  rolesPermitidos?: RolCodigo[]
}

/**
 * Redirige a login sin sesión o a la home del rol si no tiene permiso.
 */
export function RutaProtegidaAdmin({
  children,
  rolesPermitidos,
}: RutaProtegidaAdminProps) {
  const { sesionActiva, usuario, tieneRol } = useAuthAdmin()
  const ubicacion = useLocation()

  // Sin token válido se envía al formulario de acceso
  if (!sesionActiva || !usuario) {
    return <Navigate to="/admin/login" replace state={{ desde: ubicacion }} />
  }

  // Si la ruta lista roles, se valida pertenencia
  if (rolesPermitidos && rolesPermitidos.length > 0) {
    if (!tieneRol(...rolesPermitidos)) {
      const destino = rutaInicialPorRol(usuario.rolCodigo)
      return <Navigate to={destino} replace />
    }
  }

  return <>{children}</>
}
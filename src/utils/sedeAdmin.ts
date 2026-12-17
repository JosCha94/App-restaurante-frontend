/**
 * Utilidades de sede para el panel (filtros de pedidos por rol).
 */
import type { RolCodigo, UsuarioAutenticado } from '../types/admin'

const ROLES_CON_SEDE_OBLIGATORIA: RolCodigo[] = [
  'CAMARERO',
  'COCINA',
  'DELIVERY',
]

/** true si el rol solo debe operar pedidos de su sede asignada. */
export function rolRestringidoPorSede(rol: RolCodigo): boolean {
  return ROLES_CON_SEDE_OBLIGATORIA.includes(rol)
}

/**
 * localId enviado a GET /pedidos: ADMIN usa el selector; el resto, su sede.
 */
export function localIdParaConsultaPedidos(
  usuario: UsuarioAutenticado | null,
  localSeleccionadoAdmin: string,
): number | undefined {
  if (!usuario) {
    return undefined
  }
  if (usuario.rolCodigo === 'ADMIN') {
    return localSeleccionadoAdmin
      ? Number.parseInt(localSeleccionadoAdmin, 10)
      : undefined
  }
  if (rolRestringidoPorSede(usuario.rolCodigo)) {
    return usuario.localId ?? undefined
  }
  return undefined
}
/**
 * Cliente HTTP centralizado para la API NestJS del restaurante.
 */
import {
  ErrorApi,
  type ActualizarContenidoPayload,
  type AuditoriaLogApi,
  type CrearPedidoPayload,
  type CrearUsuarioPayload,
  type FiltrosAuditoria,
  type HistorialEstadoApi,
  type EquipoApi,
  type EquipoFormularioPayload,
  type LocalApi,
  type LocalFormularioPayload,
  type PaginaContenidoApi,
  type PedidoAdminApi,
  type PlatoApi,
  type PlatoFormularioPayload,
  type RespuestaCrearPedido,
  type RespuestaLogin,
  type RolCodigo,
  type SlugContenido,
  type UsuarioAdminApi,
} from '../types/admin'

/** Clave en localStorage donde el panel guarda el token JWT. */
export const CLAVE_TOKEN_ADMIN = 'restaurante-admin-token'

/** Clave en localStorage donde se guarda el usuario autenticado. */
export const CLAVE_USUARIO_ADMIN = 'restaurante-admin-usuario'

/** URL base leída desde variables de entorno de Vite. */
const URL_BASE_API =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

/** Indica si la ruta actual es la pantalla de login (evita bucle al cerrar sesión). */
function estamosEnLoginAdmin(): boolean {
  return window.location.pathname.startsWith('/admin/login')
}

/**
 * Limpia credenciales del admin en localStorage tras un 401.
 */
export function limpiarSesionAdmin(): void {
  localStorage.removeItem(CLAVE_TOKEN_ADMIN)
  localStorage.removeItem(CLAVE_USUARIO_ADMIN)
}

/**
 * Redirige al login del panel cuando la sesión expiró o es inválida.
 */
function redirigirLoginAdmin(): void {
  if (!estamosEnLoginAdmin()) {
    window.location.assign('/admin/login')
  }
}

/**
 * Lee el token JWT almacenado para peticiones protegidas.
 */
export function obtenerTokenAdmin(): string | null {
  return localStorage.getItem(CLAVE_TOKEN_ADMIN)
}

/**
 * Extrae un mensaje legible del cuerpo JSON de error de NestJS.
 */
async function extraerMensajeError(respuesta: Response): Promise<string> {
  try {
    const datos = (await respuesta.json()) as {
      message?: string | string[]
      error?: string
    }
  // Si message es un arreglo de validación, se une en una sola cadena
    if (Array.isArray(datos.message)) {
      return datos.message.join(' ')
    }
    if (typeof datos.message === 'string') {
      return datos.message
    }
    if (typeof datos.error === 'string') {
      return datos.error
    }
  } catch {
    // Cuerpo vacío o no JSON: se usa el texto por defecto más abajo
  }
  return `Error ${respuesta.status}: ${respuesta.statusText || 'solicitud fallida'}`
}

interface OpcionesSolicitud {
  /** Método HTTP (GET, POST, etc.). */
  metodo?: string
  /** Cuerpo serializable a JSON. */
  cuerpo?: unknown
  /** Si true, no envía Authorization ni redirige en 401. */
  publica?: boolean
}

/**
 * Ejecuta fetch contra la API con manejo de token, errores y 401.
 */
export async function solicitar<T>(
  ruta: string,
  opciones: OpcionesSolicitud = {},
): Promise<T> {
  const metodo = opciones.metodo ?? 'GET'
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }

  let cuerpoEnviar: string | undefined
  if (opciones.cuerpo !== undefined) {
    headers['Content-Type'] = 'application/json'
    cuerpoEnviar = JSON.stringify(opciones.cuerpo)
  }

  if (!opciones.publica) {
    const token = obtenerTokenAdmin()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  const respuesta = await fetch(`${URL_BASE_API}${ruta}`, {
    method: metodo,
    headers,
    body: cuerpoEnviar,
  })

  if (respuesta.status === 401 && !opciones.publica) {
    limpiarSesionAdmin()
    redirigirLoginAdmin()
    const mensaje = await extraerMensajeError(respuesta)
    throw new ErrorApi(mensaje, 401)
  }

  if (!respuesta.ok) {
    const mensaje = await extraerMensajeError(respuesta)
    throw new ErrorApi(mensaje, respuesta.status)
  }

  if (respuesta.status === 204) {
    return undefined as T
  }

  return (await respuesta.json()) as T
}

/**
 * Inicia sesión administrativa con documento y contraseña.
 */
export function apiLogin(
  numeroDocumento: string,
  password: string,
): Promise<RespuestaLogin> {
  return solicitar<RespuestaLogin>('/auth/login', {
    metodo: 'POST',
    cuerpo: { numeroDocumento, password },
    publica: true,
  })
}

/**
 * Obtiene el contenido JSON de una página pública por slug.
 */
export function apiObtenerContenido(
  slug: SlugContenido,
): Promise<PaginaContenidoApi> {
  return solicitar<PaginaContenidoApi>(`/contenido/${slug}`, { publica: true })
}

/**
 * Actualiza título y contenido de una página (requiere rol de contenido).
 */
export function apiActualizarContenido(
  slug: SlugContenido,
  payload: ActualizarContenidoPayload,
): Promise<PaginaContenidoApi> {
  return solicitar<PaginaContenidoApi>(`/contenido/${slug}`, {
    metodo: 'PUT',
    cuerpo: payload,
  })
}

/**
 * Lista platos disponibles (público) con query opcional.
 */
export function apiListarPlatos(
  parametros?: Record<string, string | boolean>,
): Promise<PlatoApi[]> {
  const busqueda = new URLSearchParams()
  if (parametros) {
    Object.entries(parametros).forEach(([clave, valor]) => {
      busqueda.set(clave, String(valor))
    })
  }
  const query = busqueda.toString()
  const ruta = query ? `/platos?${query}` : '/platos'
  return solicitar<PlatoApi[]>(ruta, { publica: true })
}

/** Crea un plato nuevo en catálogo. */
export function apiCrearPlato(payload: PlatoFormularioPayload): Promise<PlatoApi> {
  return solicitar<PlatoApi>('/platos', { metodo: 'POST', cuerpo: payload })
}

/** Actualiza campos parciales de un plato. */
export function apiActualizarPlato(
  id: number,
  payload: Partial<PlatoFormularioPayload>,
): Promise<PlatoApi> {
  return solicitar<PlatoApi>(`/platos/${id}`, {
    metodo: 'PATCH',
    cuerpo: payload,
  })
}

/** Elimina un plato del catálogo. */
export function apiEliminarPlato(id: number): Promise<void> {
  return solicitar<void>(`/platos/${id}`, { metodo: 'DELETE' })
}

/** Lista locales activos (público). */
export function apiListarLocales(): Promise<LocalApi[]> {
  return solicitar<LocalApi[]>('/locales', { publica: true })
}

/** Crea una sede nueva. */
export function apiCrearLocal(
  payload: LocalFormularioPayload,
): Promise<LocalApi> {
  return solicitar<LocalApi>('/locales', { metodo: 'POST', cuerpo: payload })
}

/** Actualiza datos de una sede. */
export function apiActualizarLocal(
  id: number,
  payload: Partial<LocalFormularioPayload>,
): Promise<LocalApi> {
  return solicitar<LocalApi>(`/locales/${id}`, {
    metodo: 'PATCH',
    cuerpo: payload,
  })
}

/** Desactiva o elimina una sede según implementación del backend. */
export function apiEliminarLocal(id: number): Promise<void> {
  return solicitar<void>(`/locales/${id}`, { metodo: 'DELETE' })
}

/** Lista miembros del equipo activos (público). */
export function apiListarEquipo(): Promise<EquipoApi[]> {
  return solicitar<EquipoApi[]>('/equipo', { publica: true })
}

/** Crea un miembro del equipo. */
export function apiCrearEquipo(
  payload: EquipoFormularioPayload,
): Promise<EquipoApi> {
  return solicitar<EquipoApi>('/equipo', { metodo: 'POST', cuerpo: payload })
}

/** Actualiza un miembro del equipo. */
export function apiActualizarEquipo(
  id: number,
  payload: Partial<EquipoFormularioPayload>,
): Promise<EquipoApi> {
  return solicitar<EquipoApi>(`/equipo/${id}`, {
    metodo: 'PATCH',
    cuerpo: payload,
  })
}

/** Desactiva un miembro del equipo. */
export function apiEliminarEquipo(id: number): Promise<void> {
  return solicitar<void>(`/equipo/${id}`, { metodo: 'DELETE' })
}

/** Registra un pedido desde el sitio público. */
export function apiCrearPedido(
  payload: CrearPedidoPayload,
): Promise<RespuestaCrearPedido> {
  return solicitar<RespuestaCrearPedido>('/pedidos', {
    metodo: 'POST',
    cuerpo: payload,
    publica: true,
  })
}

/** Consulta pedidos para el panel con filtros de búsqueda. */
export function apiListarPedidosAdmin(
  parametros: Record<string, string | number | undefined>,
): Promise<PedidoAdminApi[]> {
  const busqueda = new URLSearchParams()
  Object.entries(parametros).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== '') {
      busqueda.set(clave, String(valor))
    }
  })
  const query = busqueda.toString()
  const ruta = query ? `/pedidos?${query}` : '/pedidos'
  return solicitar<PedidoAdminApi[]>(ruta)
}

/** Asigna uno o varios pedidos al usuario camarero o delivery actual. */
export function apiAsignarPedidos(pedidoIds: number[]): Promise<PedidoAdminApi[]> {
  return solicitar<PedidoAdminApi[]>('/pedidos/asignar', {
    metodo: 'POST',
    cuerpo: { pedidoIds },
  })
}

/** Agrega una ronda adicional a un pedido en salón. */
export function apiAgregarRonda(
  pedidoId: number,
  items: Array<{ platoId: number; cantidad: number }>,
  notasRonda?: string,
): Promise<PedidoAdminApi> {
  return solicitar<PedidoAdminApi>(`/pedidos/${pedidoId}/rondas`, {
    metodo: 'POST',
    cuerpo: { items, notasRonda },
  })
}

/** Cambia el estado de cocina de una ronda. */
export function apiActualizarEstadoRonda(
  rondaId: number,
  estado: string,
): Promise<unknown> {
  return solicitar(`/pedidos/rondas/${rondaId}/estado`, {
    metodo: 'PATCH',
    cuerpo: { estado },
  })
}

/** Avanza el flujo de entrega de un pedido delivery. */
export function apiActualizarEstadoDelivery(
  pedidoId: number,
  estadoDelivery: string,
): Promise<PedidoAdminApi> {
  return solicitar<PedidoAdminApi>(`/pedidos/${pedidoId}/estado-delivery`, {
    metodo: 'PATCH',
    cuerpo: { estadoDelivery },
  })
}

/** Cierra la cuenta de un pedido en salón. */
export function apiCerrarPedido(pedidoId: number): Promise<PedidoAdminApi> {
  return solicitar<PedidoAdminApi>(`/pedidos/${pedidoId}/cerrar`, {
    metodo: 'PATCH',
  })
}

/** Obtiene el historial de cambios de estado (solo ADMIN en backend). */
export function apiHistorialPedido(
  pedidoId: number,
): Promise<HistorialEstadoApi[]> {
  return solicitar<HistorialEstadoApi[]>(`/pedidos/${pedidoId}/historial`)
}

/** Lista usuarios del sistema. */
export function apiListarUsuarios(): Promise<UsuarioAdminApi[]> {
  return solicitar<UsuarioAdminApi[]>('/usuarios')
}

/** Registra un usuario administrativo o de operación. */
export function apiCrearUsuario(
  payload: CrearUsuarioPayload,
): Promise<UsuarioAdminApi> {
  return solicitar<UsuarioAdminApi>('/usuarios', {
    metodo: 'POST',
    cuerpo: payload,
  })
}

/** Cambia el rol asignado a un usuario. */
export function apiActualizarRolUsuario(
  id: number,
  rolCodigo: RolCodigo,
): Promise<UsuarioAdminApi> {
  return solicitar<UsuarioAdminApi>(`/usuarios/${id}/rol`, {
    metodo: 'PATCH',
    cuerpo: { rolCodigo },
  })
}

/** Activa o desactiva una cuenta de usuario. */
export function apiActualizarEstadoUsuario(
  id: number,
  activo: boolean,
): Promise<UsuarioAdminApi> {
  return solicitar<UsuarioAdminApi>(`/usuarios/${id}/estado`, {
    metodo: 'PATCH',
    cuerpo: { activo },
  })
}

/** Asigna o quita la sede vinculada a un usuario. */
export function apiActualizarLocalUsuario(
  id: number,
  localId: number | null,
): Promise<UsuarioAdminApi> {
  return solicitar<UsuarioAdminApi>(`/usuarios/${id}/local`, {
    metodo: 'PATCH',
    cuerpo: { localId },
  })
}

/** Consulta la bitácora de auditoría con filtros opcionales. */
export function apiListarAuditoria(
  filtros: FiltrosAuditoria,
): Promise<AuditoriaLogApi[]> {
  const busqueda = new URLSearchParams()
  if (filtros.usuarioId) busqueda.set('usuarioId', String(filtros.usuarioId))
  if (filtros.entidad) busqueda.set('entidad', filtros.entidad)
  if (filtros.accion) busqueda.set('accion', filtros.accion)
  if (filtros.desde) busqueda.set('desde', filtros.desde)
  if (filtros.hasta) busqueda.set('hasta', filtros.hasta)
  const query = busqueda.toString()
  const ruta = query ? `/auditoria?${query}` : '/auditoria'
  return solicitar<AuditoriaLogApi[]>(ruta)
}
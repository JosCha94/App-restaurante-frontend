/**
 * Tipos estrictos del panel administrativo y contratos con la API NestJS.
 */
import type { CategoriaPlato, TipoDocumento } from './pedido'

/** Códigos de rol admitidos por el backend. */
export type RolCodigo =
  | 'ADMIN'
  | 'GESTOR_CONTENIDO'
  | 'CAMARERO'
  | 'COCINA'
  | 'DELIVERY'

/** Slugs de páginas de contenido editables. */
export type SlugContenido =
  | 'home'
  | 'nosotros'
  | 'locales'
  | 'carta'
  | 'header'
  | 'footer'

/** Usuario devuelto tras un login exitoso. */
export interface UsuarioAutenticado {
  id: number
  rolCodigo: RolCodigo
  nombres: string
  apellidos: string
  /** Sede asignada (camarero, cocina, delivery). Puede faltar en sesiones antiguas. */
  localId?: number | null
}

/** Respuesta estándar del endpoint POST /auth/login. */
export interface RespuestaLogin {
  accessToken: string
  usuario: UsuarioAutenticado
}

/** Sesión persistida en el navegador para el panel admin. */
export interface SesionAdmin {
  token: string
  usuario: UsuarioAutenticado
}

/** Registro de página de contenido desde la API. */
export interface PaginaContenidoApi {
  id: number
  slug: SlugContenido
  titulo: string
  contenido: Record<string, unknown>
  actualizadoEn: string
}

/** Payload PUT /contenido/:slug. */
export interface ActualizarContenidoPayload {
  titulo: string
  contenido: Record<string, unknown>
}

/** Bloque banner compartido por home, nosotros y seed del backend. */
export interface ContenidoBanner {
  titulo: string
  subtitulo: string
  texto?: string
  imagenUrl: string
  ctaTexto?: string
  ctaEnlace?: string
}

/** @deprecated Usar ContenidoBanner; alias para compatibilidad. */
export type ContenidoBannerHome = ContenidoBanner

/** Misión y visión embebida en distintas páginas. */
export interface ContenidoMisionVision {
  mision: string
  vision: string
  valores?: string[]
}

/** Miembro del equipo en el contenido de nosotros. */
export interface MiembroEquipoContenido {
  nombre: string
  rol: string
  cargo?: string
  descripcion?: string
  fotoUrl: string
}

/** Plato tal como lo expone Prisma vía REST. */
export interface PlatoApi {
  id: number
  nombre: string
  categoria: CategoriaPlato
  precioSoles: number | string
  descripcionCorta: string
  descripcionCarta: string
  ingredientes: string[]
  porcion: string
  alergenos: string[]
  imagenUrl: string
  disponible: boolean
  mostrarEnHome: boolean
  ordenHome: number | null
}

/** DTO de creación/actualización de plato. */
export interface PlatoFormularioPayload {
  nombre: string
  categoria: CategoriaPlato
  precioSoles: number
  descripcionCorta: string
  descripcionCarta: string
  ingredientes: string[]
  porcion: string
  alergenos: string[]
  imagenUrl: string
  disponible?: boolean
  mostrarEnHome?: boolean
  ordenHome?: number | null
}

/** Local devuelto por la API. */
export interface LocalApi {
  id: number
  nombre: string
  direccion: string
  enlaceMapa: string
  horario: string
  telefono: string
  tieneSalon: boolean
  tieneDelivery: boolean
  /** Array de URLs o, en datos legacy del seed, un único string. */
  galeriaFotos: string[] | string
  activo: boolean
}

/** Payload POST/PATCH de local. */
export interface LocalFormularioPayload {
  nombre: string
  direccion: string
  enlaceMapa: string
  horario: string
  telefono: string
  tieneSalon?: boolean
  tieneDelivery?: boolean
  /** Array de URLs o, en datos legacy del seed, un único string. */
  galeriaFotos: string[] | string
  activo?: boolean
}

/** Miembro del equipo devuelto por GET /equipo. */
export interface EquipoApi {
  id: number
  nombre: string
  cargo: string
  descripcion: string
  fotoUrl: string
  orden: number
  activo: boolean
}

/** Payload POST/PATCH de miembro del equipo. */
export interface EquipoFormularioPayload {
  nombre: string
  cargo: string
  descripcion: string
  fotoUrl: string
  orden?: number
  activo?: boolean
}

export type EstadoRonda =
  | 'nuevo'
  | 'en_preparacion'
  | 'listo_para_servir'
  | 'servido'

export type EstadoDelivery =
  | 'listo_para_enviar'
  | 'en_envio'
  | 'enviado'

export type EstadoCuenta = 'en_curso' | 'cerrado'

export type ModalidadPedidoApi = 'local' | 'delivery'

/** Ítem de una ronda de pedido. */
export interface PedidoItemApi {
  id: number
  platoId: number
  nombrePlatoSnapshot: string
  precioUnitarioSnapshot: number | string
  cantidad: number
  subtotalSoles: number | string
}

/** Ronda asociada a un pedido en salón. */
export interface RondaPedidoApi {
  id: number
  numeroRonda: number
  estado: EstadoRonda
  notasRonda: string | null
  items: PedidoItemApi[]
}

/** Pedido completo para vistas admin. */
export interface PedidoAdminApi {
  id: number
  codigoPedido: string
  modalidad: ModalidadPedidoApi
  estadoCuenta: EstadoCuenta
  clienteNombre: string
  clienteNumDoc: string
  localId: number | null
  local?: LocalApi | null
  camareroId: number | null
  deliveryUsuarioId: number | null
  estadoDelivery: EstadoDelivery | null
  notasCocina: string | null
  totalSoles: number | string
  creadoEn: string
  rondas: RondaPedidoApi[]
  camarero?: { id: number; nombres: string; apellidos: string } | null
  deliveryUsuario?: { id: number; nombres: string; apellidos: string } | null
}

/** Body POST /pedidos (cliente público). */
export interface CrearPedidoPayload {
  clienteNombre: string
  clienteNumDoc: string
  modalidad: ModalidadPedidoApi
  localId?: number
  items: Array<{ platoId: number; cantidad: number }>
}

/** Respuesta de creación de pedido con código legible. */
export interface RespuestaCrearPedido {
  id: number
  codigoPedido: string
  totalSoles: number | string
}

/** Entrada del historial de estados de un pedido. */
export interface HistorialEstadoApi {
  id: number
  pedidoId: number
  rondaId: number | null
  estadoAnterior: string | null
  estadoNuevo: string
  creadoEn: string
  cambiadoPor?: { nombres: string; apellidos: string } | null
}

/** Usuario listado en administración. */
export interface UsuarioAdminApi {
  id: number
  nombres: string
  apellidos: string
  tipoDocumento: TipoDocumento
  numeroDocumento: string
  celular: string
  correo: string
  activo: boolean
  localId: number | null
  local: { id: number; nombre: string } | null
  rol: { id: number; codigo: RolCodigo; nombre: string }
}

/** Payload POST /usuarios. */
export interface CrearUsuarioPayload {
  nombres: string
  apellidos: string
  tipoDocumento: TipoDocumento
  numeroDocumento: string
  celular: string
  correo: string
  password: string
  rolCodigo: RolCodigo
  localId?: number
}

/** Registro de auditoría. */
export interface AuditoriaLogApi {
  id: number
  usuarioId: number | null
  accion: string
  entidad: string
  entidadId: string
  detalleResumen: string
  datosAnteriores: Record<string, unknown> | null
  datosNuevos: Record<string, unknown> | null
  creadoEn: string
  usuario?: {
    id: number
    nombres: string
    apellidos: string
    correo: string
  } | null
}

/** Filtros GET /auditoria. */
export interface FiltrosAuditoria {
  usuarioId?: number
  entidad?: string
  accion?: string
  desde?: string
  hasta?: string
}

/** Error tipado lanzado por el cliente HTTP. */
export class ErrorApi extends Error {
  /** Código HTTP recibido del servidor. */
  readonly estadoHttp: number

  /**
   * Crea un error de API con mensaje legible para mostrar en la UI.
   */
  constructor(mensaje: string, estadoHttp: number) {
    super(mensaje)
    this.name = 'ErrorApi'
    this.estadoHttp = estadoHttp
  }
}
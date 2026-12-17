/**
 * Utilidades compartidas para las vistas de pedidos del panel admin.
 */
import type { EstadoDelivery, EstadoRonda, PedidoAdminApi } from '../types/admin'

/** Etiquetas en español para estados de ronda en salón. */
export const etiquetaEstadoRonda: Record<EstadoRonda, string> = {
  nuevo: 'Nuevo pedido',
  en_preparacion: 'En preparación',
  listo_para_servir: 'Listo para servir',
  servido: 'Servido',
}

/** Etiquetas en español para estados de delivery. */
export const etiquetaEstadoDelivery: Record<EstadoDelivery, string> = {
  listo_para_enviar: 'Listo para enviar',
  en_envio: 'En envío',
  enviado: 'Enviado',
}

/**
 * Calcula el siguiente estado de una ronda según el flujo del backend.
 */
export function siguienteEstadoRonda(actual: EstadoRonda): EstadoRonda | null {
  if (actual === 'nuevo') {
    return 'en_preparacion'
  }
  if (actual === 'en_preparacion') {
    return 'listo_para_servir'
  }
  if (actual === 'listo_para_servir') {
    return 'servido'
  }
  return null
}

/**
 * Texto del botón que avanza una ronda al siguiente estado.
 */
export function textoBotonAvanzarRonda(siguiente: EstadoRonda): string {
  if (siguiente === 'en_preparacion') {
    return 'En preparación'
  }
  return `Marcar como ${etiquetaEstadoRonda[siguiente]}`
}

/**
 * Cocina: nuevo → en preparación → listo; camarero asignado: servido.
 */
export function botonAvanzarRonda(
  estadoActual: EstadoRonda,
  opciones: {
    cuentaEnCurso: boolean
    esAdmin: boolean
    esCocina: boolean
    camareroAsignadoAlPedido: boolean
  },
): { visible: boolean; siguiente: EstadoRonda | null } {
  const siguiente = siguienteEstadoRonda(estadoActual)
  if (!siguiente || !opciones.cuentaEnCurso) {
    return { visible: false, siguiente: null }
  }

  if (opciones.esAdmin) {
    return { visible: true, siguiente }
  }

  if (opciones.esCocina && estadoActual === 'nuevo') {
    return { visible: true, siguiente }
  }

  if (opciones.esCocina && estadoActual === 'en_preparacion') {
    return { visible: true, siguiente }
  }

  if (
    opciones.camareroAsignadoAlPedido &&
    estadoActual === 'listo_para_servir'
  ) {
    return { visible: true, siguiente }
  }

  return { visible: false, siguiente: null }
}

export type FiltroCocinaLocal = 'nuevo_pedido' | 'en_preparacion'

/**
 * Pedidos en curso con al menos una ronda en el estado indicado (vista cocina).
 */
export function filtrarPedidosCocina(
  pedidos: PedidoAdminApi[],
  filtro: FiltroCocinaLocal,
): PedidoAdminApi[] {
  return pedidos.filter(
    (p) =>
      p.estadoCuenta === 'en_curso' &&
      p.rondas.some((r) => r.estado === filtroEstadoRondaCocina(filtro)),
  )
}

function filtroEstadoRondaCocina(filtro: FiltroCocinaLocal): EstadoRonda {
  return filtro === 'nuevo_pedido' ? 'nuevo' : 'en_preparacion'
}

/**
 * Calcula el siguiente estado de entrega para pedidos delivery.
 */
export function siguienteEstadoDelivery(
  actual: EstadoDelivery,
): EstadoDelivery | null {
  if (actual === 'listo_para_enviar') {
    return 'en_envio'
  }
  if (actual === 'en_envio') {
    return 'enviado'
  }
  return null
}

/**
 * Formatea montos en soles peruanos con dos decimales.
 */
export function formatoSoles(valor: number | string): string {
  return `S/ ${Number(valor).toFixed(2)}`
}
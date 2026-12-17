/**
 * Utilidades compartidas para las vistas de pedidos del panel admin.
 */
import type { EstadoDelivery, EstadoRonda } from '../types/admin'

/** Etiquetas en español para estados de ronda en salón. */
export const etiquetaEstadoRonda: Record<EstadoRonda, string> = {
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
  if (actual === 'en_preparacion') {
    return 'listo_para_servir'
  }
  if (actual === 'listo_para_servir') {
    return 'servido'
  }
  return null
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
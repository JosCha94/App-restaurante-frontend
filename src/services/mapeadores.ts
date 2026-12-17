/**
 * Convierte respuestas de la API NestJS al modelo usado por las páginas públicas.
 */
import type { Local, Plato } from '../types/pedido'
import type { LocalApi, PlatoApi } from '../types/admin'

/**
 * Transforma un plato de Prisma al tipo Plato del carrito público.
 */
export function mapearPlatoDesdeApi(plato: PlatoApi): Plato {
  // El id numérico se serializa a cadena para reutilizar el carrito existente
  return {
    id: String(plato.id),
    nombre: plato.nombre,
    categoria: plato.categoria,
    precio: Number(plato.precioSoles),
    imagen: plato.imagenUrl,
    descripcion: plato.descripcionCarta,
    ingredientes: plato.ingredientes ?? [],
    porcion: plato.porcion,
    alergenos: plato.alergenos ?? [],
  }
}

/**
 * Convierte galeriaFotos del backend (array JSON o string suelto del seed) en string[].
 */
export function normalizarGaleriaImagenes(
  galeria: LocalApi['galeriaFotos'] | unknown,
): string[] {
  if (Array.isArray(galeria)) {
    return galeria.filter((url): url is string => typeof url === 'string')
  }
  if (typeof galeria === 'string' && galeria.trim()) {
    return [galeria.trim()]
  }
  return []
}

/**
 * Transforma un local de la API al tipo Local de la interfaz pública.
 */
export function mapearLocalDesdeApi(local: LocalApi): Local {
  return {
    id: String(local.id),
    nombre: local.nombre,
    direccion: local.direccion,
    horario: local.horario,
    telefono: local.telefono,
    enlaceMapa: local.enlaceMapa,
    imagenes: normalizarGaleriaImagenes(local.galeriaFotos),
    salon: local.tieneSalon,
    delivery: local.tieneDelivery,
  }
}

/**
 * Intenta obtener el id numérico de un plato del carrito para POST /pedidos.
 */
export function platoIdNumericoDesdeCarrito(platoId: string): number | null {
  const numero = Number.parseInt(platoId, 10)
  if (Number.isNaN(numero) || numero <= 0) {
    return null
  }
  return numero
}
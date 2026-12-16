/** Sedes del restaurante usadas en Locales y en el selector de Mi pedido. */
import type { Local } from '../types/pedido'

export const locales: Local[] = [
  {
    id: 'loc-miraflores',
    nombre: 'Sabor del Valle — Miraflores',
    direccion: 'Av. Mariscal La Mar 1240, Miraflores, Lima',
    horario: 'Lun–Dom: 12:00 – 22:30',
    telefono: '+51 1 446 7820',
    enlaceMapa: 'https://maps.google.com/?q=Miraflores+Lima',
    imagenes: ['/imagenes/local1.avif', '/imagenes/mas.avif'],
    salon: true,
    delivery: true,
  },
  {
    id: 'loc-sanisidro',
    nombre: 'Sabor del Valle — San Isidro',
    direccion: 'Calle Las Begonias 475, San Isidro, Lima',
    horario: 'Lun–Sáb: 12:00 – 22:00 | Dom: 12:00 – 21:00',
    telefono: '+51 1 612 3345',
    enlaceMapa: 'https://maps.google.com/?q=San+Isidro+Lima',
    imagenes: ['/imagenes/local2.avif', '/imagenes/local1.avif'],
    salon: true,
    delivery: true,
  },
  {
    id: 'loc-barranco',
    nombre: 'Sabor del Valle — Barranco',
    direccion: 'Jr. Batalla de Ayacucho 301, Barranco, Lima',
    horario: 'Mar–Dom: 13:00 – 23:00 | Lun: cerrado',
    telefono: '+51 1 477 9088',
    enlaceMapa: 'https://maps.google.com/?q=Barranco+Lima',
    imagenes: ['/imagenes/local2.avif', '/imagenes/mas.avif'],
    salon: true,
    delivery: false,
  },
]

/** Busca una sede por su identificador (p. ej. al mostrar el resumen del pedido). */
export function obtenerLocalPorId(id: string): Local | undefined {
  return locales.find((local) => local.id === id)
}
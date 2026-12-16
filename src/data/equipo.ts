/** Personal del restaurante mostrado en la página Nosotros. */
import type { MiembroEquipo } from '../types/pedido'

export const equipo: MiembroEquipo[] = [
  {
    id: 'eq-1',
    nombre: 'María Fernanda Ríos',
    cargo: 'Chef ejecutiva',
    descripcion:
      'Con más de 15 años en cocina peruana contemporánea, lidera el menú de temporada y la formación del equipo.',
    foto: '/imagenes/mas.avif',
  },
  {
    id: 'eq-2',
    nombre: 'Carlos Mendieta',
    cargo: 'Chef de partida — fondos',
    descripcion:
      'Especialista en saltados y guisos criollos; cuida el fuego y el balance de sabores en cada plato.',
    foto: '/imagenes/comida.avif',
  },
  {
    id: 'eq-3',
    nombre: 'Lucía Vargas',
    cargo: 'Pastelera',
    descripcion:
      'Creadora de postres que reinterpretan clásicos limeños con técnicas actuales y presentación cuidada.',
    foto: '/imagenes/mas.avif',
  },
  {
    id: 'eq-4',
    nombre: 'Andrés Polo',
    cargo: 'Sommelier y bar',
    descripcion:
      'Arma maridajes con piscos y vinos peruanos, y supervisa la carta de bebidas y cócteles sin alcohol.',
    foto: '/imagenes/logo.avif',
  },
]
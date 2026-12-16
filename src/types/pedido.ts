/**
 * Tipos TypeScript del dominio del restaurante: carta, locales, carrito y pedido.
 * `DatosEntrega` es un tipo discriminado por `modalidad` (local | delivery).
 */
export type CategoriaPlato = 'Entradas' | 'Fondos' | 'Bebidas' | 'Postres'

export interface Plato {
  id: string
  nombre: string
  categoria: CategoriaPlato
  precio: number
  imagen: string
  descripcion: string
  ingredientes: string[]
  porcion: string
  alergenos?: string[]
}

export interface Local {
  id: string
  nombre: string
  direccion: string
  horario: string
  telefono: string
  enlaceMapa: string
  imagenes: string[]
  salon: boolean
  delivery: boolean
}

export interface MiembroEquipo {
  id: string
  nombre: string
  cargo: string
  descripcion: string
  foto: string
}

export interface ItemCarrito {
  platoId: string
  cantidad: number
}

export type TipoDocumento = 'DNI' | 'CE'

export interface DatosCliente {
  nombreCompleto: string
  tipoDocumento: TipoDocumento
  numeroDocumento: string
  notasCocina?: string
}

export type DatosEntrega = DatosCliente &
  (
    | { modalidad: 'local'; localId: string; numeroMesa: string }
    | {
        modalidad: 'delivery'
        direccion: string
        referencia: string
        telefono: string
      }
  )

export interface LineaPedido {
  plato: Plato
  cantidad: number
}

export interface PedidoConfirmado {
  lineas: LineaPedido[]
  entrega: DatosEntrega
  subtotal: number
}

export type ModalidadPedido = 'local' | 'delivery'

export interface BorradorPedido {
  carrito: ItemCarrito[]
  nombreCompleto: string
  tipoDocumento: TipoDocumento
  numeroDocumento: string
  modalidad: ModalidadPedido
  localId: string
  numeroMesa: string
  direccion: string
  referencia: string
  telefono: string
  notasCocina: string
}
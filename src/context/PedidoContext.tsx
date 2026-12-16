import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  BorradorPedido,
  ItemCarrito,
  ModalidadPedido,
  TipoDocumento,
} from '../types/pedido'

/** Clave en localStorage donde se guarda carrito y datos del formulario de pedido. */
const CLAVE_STORAGE = 'sabor-del-valle-pedido'

const borradorInicial: BorradorPedido = {
  carrito: [],
  nombreCompleto: '',
  tipoDocumento: 'DNI',
  numeroDocumento: '',
  modalidad: 'local',
  localId: '',
  numeroMesa: '',
  direccion: '',
  referencia: '',
  telefono: '',
  notasCocina: '',
}

/** Restaura el pedido guardado en el navegador o devuelve valores por defecto. */
function leerBorrador(): BorradorPedido {
  try {
    const raw = localStorage.getItem(CLAVE_STORAGE)
    if (!raw) return { ...borradorInicial }
    const parsed = JSON.parse(raw) as Partial<BorradorPedido>
    return { ...borradorInicial, ...parsed, carrito: parsed.carrito ?? [] }
  } catch {
    return { ...borradorInicial }
  }
}

interface PedidoContextValue {
  carrito: ItemCarrito[]
  totalPlatos: number
  agregarPlato: (platoId: string, cantidad?: number) => void
  actualizarCantidad: (platoId: string, cantidad: number) => void
  eliminarPlato: (platoId: string) => void
  vaciarCarrito: () => void
  nombreCompleto: string
  setNombreCompleto: (valor: string) => void
  tipoDocumento: TipoDocumento
  setTipoDocumento: (valor: TipoDocumento) => void
  numeroDocumento: string
  setNumeroDocumento: (valor: string) => void
  modalidad: ModalidadPedido
  setModalidad: (valor: ModalidadPedido) => void
  localId: string
  setLocalId: (valor: string) => void
  numeroMesa: string
  setNumeroMesa: (valor: string) => void
  direccion: string
  setDireccion: (valor: string) => void
  referencia: string
  setReferencia: (valor: string) => void
  telefono: string
  setTelefono: (valor: string) => void
  notasCocina: string
  setNotasCocina: (valor: string) => void
  reiniciarPedido: () => void
}

const PedidoContext = createContext<PedidoContextValue | null>(null)

/**
 * Provee estado global del carrito y del formulario de Mi pedido.
 * Cada cambio se persiste automáticamente en localStorage.
 */
export function PedidoProvider({ children }: { children: ReactNode }) {
  const [borrador, setBorrador] = useState<BorradorPedido>(leerBorrador)

  // Sincroniza el borrador completo con localStorage cuando cambia cualquier campo
  useEffect(() => {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(borrador))
  }, [borrador])

  /** Fusiona campos parciales en el estado del pedido (datos de cliente, entrega, etc.). */
  const actualizar = useCallback(
    (parcial: Partial<BorradorPedido>) => {
      setBorrador((prev) => ({ ...prev, ...parcial }))
    },
    [],
  )

  /** Suma unidades de un plato al carrito o crea la línea si no existía. */
  const agregarPlato = useCallback((platoId: string, cantidad = 1) => {
    setBorrador((prev) => {
      const existente = prev.carrito.find((i) => i.platoId === platoId)
      const carrito = existente
        ? prev.carrito.map((i) =>
            i.platoId === platoId
              ? { ...i, cantidad: i.cantidad + cantidad }
              : i,
          )
        : [...prev.carrito, { platoId, cantidad }]
      return { ...prev, carrito }
    })
  }, [])

  /** Establece la cantidad de un ítem; si es 0 o menos, elimina la línea del carrito. */
  const actualizarCantidad = useCallback((platoId: string, cantidad: number) => {
    setBorrador((prev) => {
      if (cantidad <= 0) {
        return {
          ...prev,
          carrito: prev.carrito.filter((i) => i.platoId !== platoId),
        }
      }
      return {
        ...prev,
        carrito: prev.carrito.map((i) =>
          i.platoId === platoId ? { ...i, cantidad } : i,
        ),
      }
    })
  }, [])

  /** Quita por completo un plato del carrito. */
  const eliminarPlato = useCallback((platoId: string) => {
    setBorrador((prev) => ({
      ...prev,
      carrito: prev.carrito.filter((i) => i.platoId !== platoId),
    }))
  }, [])

  /** Deja el carrito sin ítems (no borra datos del cliente ni modalidad). */
  const vaciarCarrito = useCallback(() => {
    actualizar({ carrito: [] })
  }, [actualizar])

  /** Limpia carrito, formulario y localStorage tras confirmar un pedido nuevo. */
  const reiniciarPedido = useCallback(() => {
    setBorrador({ ...borradorInicial })
    localStorage.removeItem(CLAVE_STORAGE)
  }, [])

  const totalPlatos = useMemo(
    () => borrador.carrito.reduce((acc, i) => acc + i.cantidad, 0),
    [borrador.carrito],
  )

  const value = useMemo<PedidoContextValue>(
    () => ({
      carrito: borrador.carrito,
      totalPlatos,
      agregarPlato,
      actualizarCantidad,
      eliminarPlato,
      vaciarCarrito,
      nombreCompleto: borrador.nombreCompleto,
      setNombreCompleto: (v) => actualizar({ nombreCompleto: v }),
      tipoDocumento: borrador.tipoDocumento,
      setTipoDocumento: (v) => actualizar({ tipoDocumento: v }),
      numeroDocumento: borrador.numeroDocumento,
      setNumeroDocumento: (v) => actualizar({ numeroDocumento: v }),
      modalidad: borrador.modalidad,
      setModalidad: (v) => actualizar({ modalidad: v }),
      localId: borrador.localId,
      setLocalId: (v) => actualizar({ localId: v }),
      numeroMesa: borrador.numeroMesa,
      setNumeroMesa: (v) => actualizar({ numeroMesa: v }),
      direccion: borrador.direccion,
      setDireccion: (v) => actualizar({ direccion: v }),
      referencia: borrador.referencia,
      setReferencia: (v) => actualizar({ referencia: v }),
      telefono: borrador.telefono,
      setTelefono: (v) => actualizar({ telefono: v }),
      notasCocina: borrador.notasCocina,
      setNotasCocina: (v) => actualizar({ notasCocina: v }),
      reiniciarPedido,
    }),
    [
      borrador,
      totalPlatos,
      agregarPlato,
      actualizarCantidad,
      eliminarPlato,
      vaciarCarrito,
      actualizar,
      reiniciarPedido,
    ],
  )

  return (
    <PedidoContext.Provider value={value}>{children}</PedidoContext.Provider>
  )
}

/** Hook para leer y modificar el pedido desde cualquier componente hijo del provider. */
export function usePedido(): PedidoContextValue {
  const ctx = useContext(PedidoContext)
  if (!ctx) {
    throw new Error('usePedido debe usarse dentro de PedidoProvider')
  }
  return ctx
}
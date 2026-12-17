/**
 * Conecta el panel de pedidos al namespace Socket.IO /pedidos.
 */
import { useEffect } from 'react'
import { io } from 'socket.io-client'
import { obtenerTokenAdmin } from '../services/api'

const URL_BASE_API =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

const EVENTO_PEDIDO_ACTUALIZADO = 'pedido.actualizado'

/**
 * Recarga el listado cuando el backend emite un cambio de pedido.
 */
export function usePedidosTiempoReal(alCambio: () => void) {
  useEffect(() => {
    const token = obtenerTokenAdmin()
    if (!token) {
      return
    }

    const socket = io(`${URL_BASE_API}/pedidos`, {
      auth: { token },
      transports: ['websocket'],
    })

    socket.on(EVENTO_PEDIDO_ACTUALIZADO, () => {
      alCambio()
    })

    return () => {
      socket.removeAllListeners()
      socket.disconnect()
    }
  }, [alCambio])
}
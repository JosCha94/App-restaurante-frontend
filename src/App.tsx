/**
 * Componente raíz: envuelve la app con el contexto de pedido, el router y el layout común.
 */
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Navbar } from './components/Navbar'
import { PedidoProvider } from './context/PedidoContext'
import { Carta } from './pages/Carta'
import { Home } from './pages/Home'
import { Locales } from './pages/Locales'
import { MiPedido } from './pages/MiPedido'
import { Nosotros } from './pages/Nosotros'

/** Define rutas públicas y la estructura Navbar + contenido + Footer. */
export function App() {
  return (
    <PedidoProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/nosotros" element={<Nosotros />} />
              <Route path="/locales" element={<Locales />} />
              <Route path="/carta" element={<Carta />} />
              <Route path="/mi-pedido" element={<MiPedido />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </PedidoProvider>
  )
}
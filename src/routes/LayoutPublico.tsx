/**
 * Layout del sitio público con Navbar y Footer.
 */
import { Route, Routes } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { Navbar } from '../components/Navbar'
import { Carta } from '../pages/Carta'
import { Home } from '../pages/Home'
import { Locales } from '../pages/Locales'
import { MiPedido } from '../pages/MiPedido'
import { Nosotros } from '../pages/Nosotros'

/**
 * Envuelve las rutas públicas existentes sin modificar sus paths.
 */
export function LayoutPublico() {
  return (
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
  )
}
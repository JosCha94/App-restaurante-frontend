/**
 * Componente raíz: contextos globales, router y división público / admin.
 */
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthAdminProvider } from './context/AuthAdminContext'
import { PedidoProvider } from './context/PedidoContext'
import { AdminLogin } from './pages/admin/AdminLogin'
import { LayoutPublico } from './routes/LayoutPublico'
import { RutasAdmin } from './routes/RutasAdmin'

/** Monta proveedores y registra rutas públicas junto al panel /admin. */
export function App() {
  return (
    <PedidoProvider>
      <AuthAdminProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/*" element={<RutasAdmin />} />
            <Route path="/*" element={<LayoutPublico />} />
          </Routes>
        </BrowserRouter>
      </AuthAdminProvider>
    </PedidoProvider>
  )
}
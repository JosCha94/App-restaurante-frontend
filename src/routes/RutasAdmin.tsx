/**
 * Árbol de rutas protegidas bajo el prefijo /admin.
 */
import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../components/admin/AdminLayout'
import { RutaProtegidaAdmin } from '../components/admin/RutaProtegidaAdmin'
import { AdminAuditoria } from '../pages/admin/AdminAuditoria'
import { AdminDashboard } from '../pages/admin/AdminDashboard'
import { AdminPaginas } from '../pages/admin/AdminPaginas'
import { AdminPedidosDelivery } from '../pages/admin/AdminPedidosDelivery'
import { AdminPedidosLocal } from '../pages/admin/AdminPedidosLocal'
import { AdminUsuarios } from '../pages/admin/AdminUsuarios'

/**
 * Agrupa layout admin y guards por rol en subrutas anidadas.
 */
export function RutasAdmin() {
  return (
    <RutaProtegidaAdmin>
      <AdminLayout>
        <Routes>
          <Route
            index
            element={
              <RutaProtegidaAdmin rolesPermitidos={['ADMIN']}>
                <AdminDashboard />
              </RutaProtegidaAdmin>
            }
          />
          <Route
            path="paginas"
            element={
              <RutaProtegidaAdmin
                rolesPermitidos={['ADMIN', 'GESTOR_CONTENIDO']}
              >
                <AdminPaginas />
              </RutaProtegidaAdmin>
            }
          />
          <Route
            path="pedidos-local"
            element={
              <RutaProtegidaAdmin
                rolesPermitidos={['ADMIN', 'CAMARERO', 'COCINA']}
              >
                <AdminPedidosLocal />
              </RutaProtegidaAdmin>
            }
          />
          <Route
            path="pedidos-delivery"
            element={
              <RutaProtegidaAdmin rolesPermitidos={['ADMIN', 'DELIVERY']}>
                <AdminPedidosDelivery />
              </RutaProtegidaAdmin>
            }
          />
          <Route
            path="usuarios"
            element={
              <RutaProtegidaAdmin rolesPermitidos={['ADMIN']}>
                <AdminUsuarios />
              </RutaProtegidaAdmin>
            }
          />
          <Route
            path="auditoria"
            element={
              <RutaProtegidaAdmin rolesPermitidos={['ADMIN']}>
                <AdminAuditoria />
              </RutaProtegidaAdmin>
            }
          />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </AdminLayout>
    </RutaProtegidaAdmin>
  )
}
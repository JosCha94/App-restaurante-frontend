/**
 * Administración de cuentas de usuario (solo rol ADMIN).
 */
import { useEffect, useState, type FormEvent } from 'react'
import {
  apiActualizarEstadoUsuario,
  apiActualizarLocalUsuario,
  apiActualizarRolUsuario,
  apiCrearUsuario,
  apiListarLocales,
  apiListarUsuarios,
} from '../../services/api'
import {
  ErrorApi,
  type LocalApi,
  type RolCodigo,
  type UsuarioAdminApi,
} from '../../types/admin'
import type { TipoDocumento } from '../../types/pedido'
import { rolRestringidoPorSede } from '../../utils/sedeAdmin'

const ROLES_OPCIONES: RolCodigo[] = [
  'ADMIN',
  'GESTOR_CONTENIDO',
  'CAMARERO',
  'COCINA',
  'DELIVERY',
]

const formularioVacio = {
  nombres: '',
  apellidos: '',
  tipoDocumento: 'DNI' as TipoDocumento,
  numeroDocumento: '',
  celular: '',
  correo: '',
  password: '',
  rolCodigo: 'CAMARERO' as RolCodigo,
  localId: '' as '' | number,
}

/**
 * Tabla y formulario modal para CRUD de usuarios del sistema.
 */
export function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState<UsuarioAdminApi[]>([])
  const [locales, setLocales] = useState<LocalApi[]>([])
  const [error, setError] = useState<string | null>(null)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [formulario, setFormulario] = useState(formularioVacio)
  const [guardando, setGuardando] = useState(false)

  /**
   * Carga el listado completo de usuarios.
   */
  const recargar = async () => {
    try {
      const lista = await apiListarUsuarios()
      setUsuarios(lista)
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'No se pudieron cargar usuarios.',
      )
    }
  }

  useEffect(() => {
    void recargar()
    void apiListarLocales()
      .then(setLocales)
      .catch(() => setLocales([]))
  }, [])

  /**
   * Registra un usuario nuevo vía POST /usuarios.
   */
  const manejarCrear = async (evento: FormEvent) => {
    evento.preventDefault()
    setGuardando(true)
    setError(null)
    try {
      const payload = {
        ...formulario,
        localId:
          formulario.localId === '' ? undefined : Number(formulario.localId),
      }
      await apiCrearUsuario(payload)
      setModalAbierto(false)
      setFormulario(formularioVacio)
      await recargar()
    } catch (err) {
      setError(err instanceof ErrorApi ? err.message : 'Error al crear usuario.')
    } finally {
      setGuardando(false)
    }
  }

  /**
   * Actualiza el rol de un usuario existente.
   */
  const cambiarRol = async (id: number, rolCodigo: RolCodigo) => {
    try {
      await apiActualizarRolUsuario(id, rolCodigo)
      await recargar()
    } catch (err) {
      setError(err instanceof ErrorApi ? err.message : 'No se pudo cambiar el rol.')
    }
  }

  /**
   * Activa o desactiva una cuenta de usuario.
   */
  const cambiarSede = async (id: number, valor: string) => {
    const localId = valor === '' ? null : Number(valor)
    try {
      await apiActualizarLocalUsuario(id, localId)
      await recargar()
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'No se pudo cambiar la sede.',
      )
    }
  }

  const cambiarEstado = async (id: number, activo: boolean) => {
    try {
      await apiActualizarEstadoUsuario(id, activo)
      await recargar()
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'No se pudo cambiar el estado.',
      )
    }
  }

  return (
    <div>
      <div className="mb-24 flex flex-wrap items-center justify-between gap-12">
        <h1 className="text-[length:var(--text-display)] font-bold text-cacao">
          Colaboradores
        </h1>
        <button
          type="button"
          onClick={() => setModalAbierto(true)}
          className="rounded-full bg-oro px-20 py-12 font-semibold text-cacao"
        >
          Registrar usuario
        </button>
      </div>

      {error && (
        <p className="mb-16 rounded-[12px] bg-terracota/15 px-14 py-12 text-terracota">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-[16px] border border-arena-oscura bg-white">
        <table className="min-w-full text-left text-[length:var(--text-pequeno)] md:text-[length:var(--text-cuerpo)]">
          <thead className="border-b border-arena-oscura bg-arena/40">
            <tr>
              <th className="px-14 py-12">Nombre</th>
              <th className="px-14 py-12">Documento</th>
              <th className="px-14 py-12">Celular</th>
              <th className="px-14 py-12">Correo</th>
              <th className="px-14 py-12">Rol</th>
              <th className="px-14 py-12">Sede</th>
              <th className="px-14 py-12">Activo</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className="border-b border-arena-oscura/50">
                <td className="px-14 py-12">
                  {u.nombres} {u.apellidos}
                </td>
                <td className="px-14 py-12">
                  {u.tipoDocumento} {u.numeroDocumento}
                </td>
                <td className="px-14 py-12">{u.celular}</td>
                <td className="px-14 py-12">{u.correo}</td>
                <td className="px-14 py-12">
                  <select
                    value={u.rol.codigo}
                    onChange={(e) =>
                      void cambiarRol(u.id, e.target.value as RolCodigo)
                    }
                    className="rounded-[8px] border px-8 py-6"
                  >
                    {ROLES_OPCIONES.map((rol) => (
                      <option key={rol} value={rol}>
                        {rol}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-14 py-12">
                  <select
                    value={u.localId ?? ''}
                    onChange={(e) => void cambiarSede(u.id, e.target.value)}
                    className="max-w-[180px] rounded-[8px] border px-8 py-6"
                    aria-label={`Sede de ${u.nombres}`}
                  >
                    <option value="">
                      {rolRestringidoPorSede(u.rol.codigo)
                        ? 'Sin sede'
                        : 'Ninguna'}
                    </option>
                    {locales.map((local) => (
                      <option key={local.id} value={local.id}>
                        {local.nombre}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-14 py-12">
                  <label className="inline-flex items-center gap-8">
                    <input
                      type="checkbox"
                      checked={u.activo}
                      onChange={(e) =>
                        void cambiarEstado(u.id, e.target.checked)
                      }
                    />
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalAbierto && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-cacao/60 p-16"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={(e) => void manejarCrear(e)}
            className="max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-[20px] bg-arena p-24"
          >
            <h2 className="mb-16 text-[length:var(--text-subtitulo)] font-bold">
              Nuevo usuario
            </h2>
            <div className="grid gap-12">
              {(
                [
                  ['nombres', 'Nombres'],
                  ['apellidos', 'Apellidos'],
                  ['numeroDocumento', 'Número documento'],
                  ['celular', 'Celular'],
                  ['correo', 'Correo'],
                  ['password', 'Contraseña'],
                ] as const
              ).map(([campo, etiqueta]) => (
                <label key={campo} className="flex flex-col gap-6">
                  <span className="text-[length:var(--text-pequeno)]">
                    {etiqueta}
                  </span>
                  <input
                    type={campo === 'password' ? 'password' : 'text'}
                    required
                    value={formulario[campo]}
                    onChange={(e) =>
                      setFormulario({ ...formulario, [campo]: e.target.value })
                    }
                    className="rounded-[10px] border px-12 py-10"
                  />
                </label>
              ))}
              <label className="flex flex-col gap-6">
                <span>Tipo documento</span>
                <select
                  value={formulario.tipoDocumento}
                  onChange={(e) =>
                    setFormulario({
                      ...formulario,
                      tipoDocumento: e.target.value as TipoDocumento,
                    })
                  }
                  className="rounded-[10px] border px-12 py-10"
                >
                  <option value="DNI">DNI</option>
                  <option value="CE">CE</option>
                </select>
              </label>
              <label className="flex flex-col gap-6">
                <span>Rol</span>
                <select
                  value={formulario.rolCodigo}
                  onChange={(e) =>
                    setFormulario({
                      ...formulario,
                      rolCodigo: e.target.value as RolCodigo,
                    })
                  }
                  className="rounded-[10px] border px-12 py-10"
                >
                  {ROLES_OPCIONES.map((rol) => (
                    <option key={rol} value={rol}>
                      {rol}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-6">
                <span>
                  Sede
                  {rolRestringidoPorSede(formulario.rolCodigo)
                    ? ' (obligatoria)'
                    : ''}
                </span>
                <select
                  value={formulario.localId}
                  required={rolRestringidoPorSede(formulario.rolCodigo)}
                  onChange={(e) =>
                    setFormulario({
                      ...formulario,
                      localId:
                        e.target.value === '' ? '' : Number(e.target.value),
                    })
                  }
                  className="rounded-[10px] border px-12 py-10"
                >
                  <option value="">Ninguna</option>
                  {locales.map((local) => (
                    <option key={local.id} value={local.id}>
                      {local.nombre}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-20 flex gap-12">
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="flex-1 rounded-full border py-12"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="flex-1 rounded-full bg-cacao py-12 text-arena"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
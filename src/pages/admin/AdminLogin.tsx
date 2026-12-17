/**
 * Pantalla pública de acceso al panel administrativo.
 */
import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  rutaInicialPorRol,
  useAuthAdmin,
} from '../../context/AuthAdminContext'
import { apiLogin } from '../../services/api'
import { ErrorApi } from '../../types/admin'

/**
 * Valida número de documento según reglas DNI (8 dígitos) o CE (9–12 alfanuméricos).
 */
function validarDocumento(numeroDocumento: string): string | null {
  const doc = numeroDocumento.trim()
  if (/^\d{8}$/.test(doc)) {
    return null
  }
  if (/^[A-Z0-9]{9,12}$/.test(doc.toUpperCase())) {
    return null
  }
  return 'DNI: 8 dígitos numéricos. CE: 9 a 12 caracteres alfanuméricos en mayúsculas.'
}

/**
 * Formulario de login contra POST /auth/login con redirección por rol.
 */
export function AdminLogin() {
  const { sesionActiva, usuario, iniciarSesion } = useAuthAdmin()
  const [numeroDocumento, setNumeroDocumento] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  // Si ya hay sesión, se envía al dashboard correspondiente al rol
  if (sesionActiva && usuario) {
    return <Navigate to={rutaInicialPorRol(usuario.rolCodigo)} replace />
  }

  /**
   * Normaliza el campo documento mientras el usuario escribe.
   */
  const manejarCambioDocumento = (valor: string) => {
    if (/^\d*$/.test(valor) && valor.length <= 8) {
      setNumeroDocumento(valor)
      return
    }
    setNumeroDocumento(
      valor.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 12),
    )
  }

  /**
   * Envía credenciales a la API y persiste el token en el contexto.
   */
  const manejarEnvio = async (evento: FormEvent) => {
    evento.preventDefault()
    setError(null)

    const errorDoc = validarDocumento(numeroDocumento)
    if (errorDoc) {
      setError(errorDoc)
      return
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }

    setCargando(true)
    try {
      const respuesta = await apiLogin(numeroDocumento.trim(), password)
      iniciarSesion({
        token: respuesta.accessToken,
        usuario: respuesta.usuario,
      })
    } catch (err) {
      if (err instanceof ErrorApi) {
        setError(err.message)
      } else {
        setError('No se pudo conectar con el servidor. Intente más tarde.')
      }
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-cacao px-16 py-32">
      <div className="w-full max-w-[420px] rounded-[24px] border border-cacao-suave bg-arena p-28 shadow-xl">
        <h1 className="mb-8 text-[length:var(--text-titulo)] font-bold text-cacao">
          Acceso administración
        </h1>
        <p className="mb-24 text-[length:var(--text-cuerpo)] text-cacao-suave">
          Ingrese su documento y contraseña asignados por el administrador.
        </p>

        <form onSubmit={manejarEnvio} className="flex flex-col gap-16" noValidate>
          <label className="flex flex-col gap-8">
            <span className="text-[length:var(--text-pequeno)] font-medium">
              Número de documento (DNI o CE)
            </span>
            <input
              type="text"
              value={numeroDocumento}
              onChange={(e) => manejarCambioDocumento(e.target.value)}
              className="rounded-[12px] border border-arena-oscura bg-white px-14 py-12 uppercase"
              autoComplete="username"
              required
            />
          </label>

          <label className="flex flex-col gap-8">
            <span className="text-[length:var(--text-pequeno)] font-medium">
              Contraseña
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-[12px] border border-arena-oscura bg-white px-14 py-12"
              autoComplete="current-password"
              required
              minLength={6}
            />
          </label>

          {error && (
            <p
              className="rounded-[12px] bg-terracota/15 px-14 py-12 text-[length:var(--text-cuerpo)] text-terracota"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={cargando}
            className="mt-8 rounded-full bg-oro px-24 py-14 text-[length:var(--text-cuerpo)] font-bold text-cacao hover:bg-oro-claro disabled:opacity-60"
          >
            {cargando ? 'Ingresando…' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="mt-24 text-center text-[length:var(--text-pequeno)]">
          <Link to="/" className="text-terracota hover:underline">
            ← Volver al sitio público
          </Link>
        </p>
      </div>
    </div>
  )
}
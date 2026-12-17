/**
 * Editor de páginas del sitio público y CRUD de locales/platos embebidos.
 */
import { useCallback, useEffect, useState } from 'react'
import {
  apiActualizarContenido,
  apiActualizarEquipo,
  apiActualizarLocal,
  apiActualizarPlato,
  apiCrearEquipo,
  apiCrearLocal,
  apiCrearPlato,
  apiEliminarEquipo,
  apiEliminarLocal,
  apiEliminarPlato,
  apiListarEquipo,
  apiListarLocales,
  apiListarPlatos,
  apiObtenerContenido,
} from '../../services/api'
import { normalizarGaleriaImagenes } from '../../services/mapeadores'
import { FormularioBannerPrincipal } from '../../components/admin/FormularioBannerPrincipal'
import { normalizarContenidoNosotros } from '../../utils/contenidoBanner'
import { formatoSoles } from '../../utils/pedidosAdmin'
import {
  ErrorApi,
  type EquipoApi,
  type EquipoFormularioPayload,
  type LocalApi,
  type LocalFormularioPayload,
  type PlatoApi,
  type PlatoFormularioPayload,
  type SlugContenido,
} from '../../types/admin'
import type { CategoriaPlato } from '../../types/pedido'

const PESTANAS: Array<{ slug: SlugContenido; etiqueta: string }> = [
  { slug: 'home', etiqueta: 'Home' },
  { slug: 'nosotros', etiqueta: 'Nosotros' },
  { slug: 'locales', etiqueta: 'Locales' },
  { slug: 'carta', etiqueta: 'Carta' },
  { slug: 'header', etiqueta: 'Header' },
  { slug: 'footer', etiqueta: 'Footer' },
]

const CATEGORIAS: CategoriaPlato[] = [
  'Entradas',
  'Fondos',
  'Bebidas',
  'Postres',
]

const localVacio: LocalFormularioPayload = {
  nombre: '',
  direccion: '',
  enlaceMapa: '',
  horario: '',
  telefono: '',
  tieneSalon: true,
  tieneDelivery: false,
  galeriaFotos: [],
  activo: true,
}

const equipoVacio: EquipoFormularioPayload = {
  nombre: '',
  cargo: '',
  descripcion: '',
  fotoUrl: '/imagenes/mas.avif',
  orden: 0,
  activo: true,
}

const platoVacio: PlatoFormularioPayload = {
  nombre: '',
  categoria: 'Fondos',
  precioSoles: 0,
  descripcionCorta: '',
  descripcionCarta: '',
  ingredientes: [],
  porcion: '',
  alergenos: [],
  imagenUrl: '/imagenes/comida.avif',
  disponible: true,
  mostrarEnHome: false,
  ordenHome: null,
}

/**
 * Gestiona contenido CMS por pestañas y catálogos relacionados.
 */
export function AdminPaginas() {
  const [pestana, setPestana] = useState<SlugContenido>('home')
  const [titulo, setTitulo] = useState('')
  const [contenido, setContenido] = useState<Record<string, unknown>>({})
  const [platos, setPlatos] = useState<PlatoApi[]>([])
  const [locales, setLocales] = useState<LocalApi[]>([])
  const [equipo, setEquipo] = useState<EquipoApi[]>([])
  const [error, setError] = useState<string | null>(null)
  const [mensajeOk, setMensajeOk] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)
  const [formLocal, setFormLocal] = useState(localVacio)
  const [formPlato, setFormPlato] = useState(platoVacio)
  const [editandoLocalId, setEditandoLocalId] = useState<number | null>(null)
  const [editandoPlatoId, setEditandoPlatoId] = useState<number | null>(null)
  const [formEquipo, setFormEquipo] = useState(equipoVacio)
  const [editandoEquipoId, setEditandoEquipoId] = useState<number | null>(null)

  /**
   * Carga página de contenido activa y catálogos auxiliares.
   */
  const cargarPestana = useCallback(async (slug: SlugContenido) => {
    setCargando(true)
    setError(null)
    setMensajeOk(null)
    try {
      const pagina = await apiObtenerContenido(slug)
      setTitulo(pagina.titulo)
      let datosContenido = (pagina.contenido as Record<string, unknown>) ?? {}
      if (slug === 'nosotros') {
        datosContenido = normalizarContenidoNosotros(datosContenido)
      }
      setContenido(datosContenido)
      if (slug === 'carta' || slug === 'home') {
        const todos = await apiListarPlatos()
        setPlatos(todos)
      }
      if (slug === 'locales') {
        const listaLocales = await apiListarLocales()
        setLocales(listaLocales)
      }
      if (slug === 'nosotros') {
        setEquipo(await apiListarEquipo())
      }
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'No se pudo cargar la página.',
      )
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    void cargarPestana(pestana)
  }, [pestana, cargarPestana])

  /**
   * Persiste título y JSON de contenido con PUT /contenido/:slug.
   */
  const guardarContenido = async () => {
    setError(null)
    setMensajeOk(null)
    try {
      await apiActualizarContenido(pestana, { titulo, contenido })
      setMensajeOk('Contenido guardado correctamente.')
    } catch (err) {
      setError(err instanceof ErrorApi ? err.message : 'Error al guardar.')
    }
  }

  /**
   * Actualiza un campo anidado del objeto contenido por ruta de claves.
   */
  const actualizarContenido = (ruta: string[], valor: unknown) => {
    setContenido((prev) => {
      const copia = { ...prev }
      let cursor: Record<string, unknown> = copia
      for (let i = 0; i < ruta.length - 1; i++) {
        const clave = ruta[i]!
        const hijo = (cursor[clave] as Record<string, unknown>) ?? {}
        cursor[clave] = { ...hijo }
        cursor = cursor[clave] as Record<string, unknown>
      }
      cursor[ruta[ruta.length - 1]!] = valor
      return copia
    })
  }

  /**
   * Lee valor anidado del contenido con valor por defecto.
   */
  const leer = (ruta: string[], defecto = ''): string => {
    let cursor: unknown = contenido
    for (const clave of ruta) {
      if (!cursor || typeof cursor !== 'object') {
        return defecto
      }
      cursor = (cursor as Record<string, unknown>)[clave]
    }
    return typeof cursor === 'string' ? cursor : defecto
  }

  const guardarEquipo = async () => {
    try {
      if (editandoEquipoId) {
        await apiActualizarEquipo(editandoEquipoId, formEquipo)
      } else {
        await apiCrearEquipo(formEquipo)
      }
      setFormEquipo(equipoVacio)
      setEditandoEquipoId(null)
      setEquipo(await apiListarEquipo())
      setMensajeOk('Miembro del equipo guardado.')
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'Error con el miembro del equipo.',
      )
    }
  }

  const guardarLocal = async () => {
    try {
      if (editandoLocalId) {
        await apiActualizarLocal(editandoLocalId, formLocal)
      } else {
        await apiCrearLocal(formLocal)
      }
      setFormLocal(localVacio)
      setEditandoLocalId(null)
      setLocales(await apiListarLocales())
      setMensajeOk('Local guardado.')
    } catch (err) {
      setError(err instanceof ErrorApi ? err.message : 'Error con el local.')
    }
  }

  const guardarPlato = async () => {
    try {
      if (editandoPlatoId) {
        await apiActualizarPlato(editandoPlatoId, formPlato)
      } else {
        await apiCrearPlato(formPlato)
      }
      setFormPlato(platoVacio)
      setEditandoPlatoId(null)
      setPlatos(await apiListarPlatos())
      setMensajeOk('Plato guardado.')
    } catch (err) {
      setError(err instanceof ErrorApi ? err.message : 'Error con el plato.')
    }
  }

  const alternarDestacadoHome = async (plato: PlatoApi) => {
    try {
      await apiActualizarPlato(plato.id, {
        mostrarEnHome: !plato.mostrarEnHome,
        ordenHome: plato.ordenHome ?? 0,
      })
      setPlatos(await apiListarPlatos())
    } catch (err) {
      setError(
        err instanceof ErrorApi ? err.message : 'No se pudo actualizar destacado.',
      )
    }
  }

  return (
    <div>
      <h1 className="mb-16 text-[length:var(--text-display)] font-bold text-cacao">
        Páginas del sitio
      </h1>

      <div className="mb-20 flex flex-wrap gap-8">
        {PESTANAS.map(({ slug, etiqueta }) => (
          <button
            key={slug}
            type="button"
            onClick={() => setPestana(slug)}
            className={[
              'cursor-pointer rounded-full px-16 py-10 text-[length:var(--text-pequeno)] font-semibold',
              pestana === slug
                ? 'bg-cacao text-arena'
                : 'border border-arena-oscura bg-white',
            ].join(' ')}
          >
            {etiqueta}
          </button>
        ))}
      </div>

      {error && (
        <p className="mb-12 rounded-[12px] bg-terracota/15 px-14 py-12 text-terracota">
          {error}
        </p>
      )}
      {mensajeOk && (
        <p className="mb-12 rounded-[12px] bg-hoja/15 px-14 py-12 text-hoja">
          {mensajeOk}
        </p>
      )}

      {cargando ? (
        <p>Cargando…</p>
      ) : (
        <div className="space-y-24">
          <label className="flex flex-col gap-8">
            <span className="font-medium">Título de página</span>
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="rounded-[12px] border px-14 py-12"
            />
          </label>

          {pestana === 'home' && (
            <section className="space-y-16 rounded-[16px] border bg-white p-20">
              <FormularioBannerPrincipal
                leer={leer}
                actualizarContenido={actualizarContenido}
              />
              <h3 className="pt-12 font-semibold">Misión y visión (resumen)</h3>
              <textarea
                rows={2}
                value={leer(['misionVision', 'mision'])}
                onChange={(e) =>
                  actualizarContenido(['misionVision', 'mision'], e.target.value)
                }
                className="w-full rounded-[10px] border px-12 py-10"
                placeholder="Misión"
              />
              <textarea
                rows={2}
                value={leer(['misionVision', 'vision'])}
                onChange={(e) =>
                  actualizarContenido(['misionVision', 'vision'], e.target.value)
                }
                className="w-full rounded-[10px] border px-12 py-10"
                placeholder="Visión"
              />
              <h3 className="pt-12 font-semibold">Platos destacados en home</h3>
              <ul className="space-y-8">
                {platos.map((plato) => (
                  <li
                    key={plato.id}
                    className="flex flex-wrap items-center justify-between gap-8 rounded-[8px] bg-arena/40 px-12 py-10"
                  >
                    <span>{plato.nombre}</span>
                    <label className="flex items-center gap-8 text-[length:var(--text-pequeno)]">
                      <input
                        type="checkbox"
                        checked={plato.mostrarEnHome}
                        onChange={() => void alternarDestacadoHome(plato)}
                      />
                      Mostrar en home
                    </label>
                    <input
                      type="number"
                      min={0}
                      className="w-70 rounded border px-8 py-6"
                      value={plato.ordenHome ?? 0}
                      onChange={(e) =>
                        void apiActualizarPlato(plato.id, {
                          ordenHome: Number(e.target.value),
                        }).then(() => apiListarPlatos().then(setPlatos))
                      }
                      aria-label={`Orden home ${plato.nombre}`}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {pestana === 'nosotros' && (
            <section className="space-y-16 rounded-[16px] border bg-white p-20">
              <FormularioBannerPrincipal
                variante="nosotros"
                leer={leer}
                actualizarContenido={actualizarContenido}
              />
              <h3 className="pt-8 font-semibold">Misión y visión completa</h3>
              <textarea
                rows={3}
                className="w-full rounded-[10px] border px-12 py-10"
                value={leer(['misionVision', 'mision'])}
                placeholder="Misión"
                onChange={(e) =>
                  actualizarContenido(['misionVision', 'mision'], e.target.value)
                }
              />
              <textarea
                rows={3}
                className="w-full rounded-[10px] border px-12 py-10"
                value={leer(['misionVision', 'vision'])}
                placeholder="Visión"
                onChange={(e) =>
                  actualizarContenido(['misionVision', 'vision'], e.target.value)
                }
              />
            </section>
          )}

          {pestana === 'nosotros' && (
            <section className="rounded-[16px] border bg-white p-20">
              <h2 className="mb-16 font-semibold">Nuestro equipo</h2>
              <div className="mb-20 grid gap-10 md:grid-cols-2">
                <input
                  placeholder="Nombre"
                  value={formEquipo.nombre}
                  onChange={(e) =>
                    setFormEquipo({ ...formEquipo, nombre: e.target.value })
                  }
                  className="rounded-[8px] border px-10 py-8"
                />
                <input
                  placeholder="Cargo"
                  value={formEquipo.cargo}
                  onChange={(e) =>
                    setFormEquipo({ ...formEquipo, cargo: e.target.value })
                  }
                  className="rounded-[8px] border px-10 py-8"
                />
                <input
                  placeholder="URL foto"
                  value={formEquipo.fotoUrl}
                  onChange={(e) =>
                    setFormEquipo({ ...formEquipo, fotoUrl: e.target.value })
                  }
                  className="md:col-span-2 rounded-[8px] border px-10 py-8"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Orden"
                  value={formEquipo.orden ?? 0}
                  onChange={(e) =>
                    setFormEquipo({
                      ...formEquipo,
                      orden: Number(e.target.value),
                    })
                  }
                  className="rounded-[8px] border px-10 py-8"
                />
                <label className="flex items-center gap-8">
                  <input
                    type="checkbox"
                    checked={formEquipo.activo ?? true}
                    onChange={(e) =>
                      setFormEquipo({
                        ...formEquipo,
                        activo: e.target.checked,
                      })
                    }
                  />
                  Activo
                </label>
                <textarea
                  placeholder="Descripción"
                  value={formEquipo.descripcion}
                  onChange={(e) =>
                    setFormEquipo({
                      ...formEquipo,
                      descripcion: e.target.value,
                    })
                  }
                  className="md:col-span-2 min-h-[100px] rounded-[8px] border px-10 py-8"
                />
              </div>
              <button
                type="button"
                onClick={() => void guardarEquipo()}
                className="mb-20 cursor-pointer rounded-full bg-hoja px-18 py-10 text-white"
              >
                {editandoEquipoId ? 'Actualizar miembro' : 'Crear miembro'}
              </button>
              <ul className="space-y-12">
                {equipo.map((m) => (
                  <li
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-8 rounded-[8px] border px-12 py-10"
                  >
                    <span>
                      {m.nombre} — {m.cargo}
                    </span>
                    <div>
                      <button
                        type="button"
                        className="cursor-pointer text-terracota"
                        onClick={() => {
                          setEditandoEquipoId(m.id)
                          setFormEquipo({
                            nombre: m.nombre,
                            cargo: m.cargo,
                            descripcion: m.descripcion,
                            fotoUrl: m.fotoUrl,
                            orden: m.orden,
                            activo: m.activo,
                          })
                        }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="ml-8 cursor-pointer text-cacao-suave"
                        onClick={() =>
                          void apiEliminarEquipo(m.id).then(() =>
                            apiListarEquipo().then(setEquipo),
                          )
                        }
                      >
                        Eliminar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(pestana === 'locales' || pestana === 'carta') && (
            <section className="rounded-[16px] border bg-white p-20">
              <textarea
                rows={2}
                className="mb-16 w-full rounded-[10px] border px-12 py-10"
                value={
                  pestana === 'locales'
                    ? leer(['introduccion'])
                    : leer(['introduccion'])
                }
                onChange={(e) =>
                  actualizarContenido(['introduccion'], e.target.value)
                }
                placeholder="Texto de cabecera"
              />
            </section>
          )}

          {pestana === 'header' && (
            <section className="space-y-12 rounded-[16px] border bg-white p-20">
              <input
                className="w-full rounded-[10px] border px-12 py-10"
                placeholder="URL logo"
                value={leer(['logoUrl'])}
                onChange={(e) => actualizarContenido(['logoUrl'], e.target.value)}
              />
              <input
                className="w-full rounded-[10px] border px-12 py-10"
                placeholder="Texto botón pedido"
                value={leer(['botonPedido', 'texto'])}
                onChange={(e) =>
                  actualizarContenido(['botonPedido', 'texto'], e.target.value)
                }
              />
            </section>
          )}

          {pestana === 'footer' && (
            <section className="space-y-12 rounded-[16px] border bg-white p-20">
              <input
                className="w-full rounded-[10px] border px-12 py-10"
                placeholder="Teléfono"
                value={leer(['contacto', 'telefono'])}
                onChange={(e) =>
                  actualizarContenido(['contacto', 'telefono'], e.target.value)
                }
              />
              <input
                className="w-full rounded-[10px] border px-12 py-10"
                placeholder="Correo"
                value={leer(['contacto', 'correo'])}
                onChange={(e) =>
                  actualizarContenido(['contacto', 'correo'], e.target.value)
                }
              />
              <input
                className="w-full rounded-[10px] border px-12 py-10"
                placeholder="Texto legal"
                value={leer(['textoLegal'])}
                onChange={(e) =>
                  actualizarContenido(['textoLegal'], e.target.value)
                }
              />
            </section>
          )}

          <button
            type="button"
            onClick={() => void guardarContenido()}
            className="cursor-pointer rounded-full bg-oro px-24 py-14 font-bold text-cacao"
          >
            Guardar contenido de página
          </button>

          {pestana === 'locales' && (
            <section className="rounded-[16px] border bg-white p-20">
              <h2 className="mb-16 font-semibold">Sedes</h2>
              <div className="mb-20 grid gap-10 md:grid-cols-2">
                {(
                  [
                    ['nombre', 'Nombre'],
                    ['direccion', 'Dirección'],
                    ['enlaceMapa', 'Enlace mapa'],
                    ['horario', 'Horario'],
                    ['telefono', 'Teléfono'],
                  ] as const
                ).map(([campo, etiqueta]) => (
                  <label key={campo} className="flex flex-col gap-6">
                    <span className="text-[length:var(--text-pequeno)]">
                      {etiqueta}
                    </span>
                    <input
                      value={formLocal[campo]}
                      onChange={(e) =>
                        setFormLocal({ ...formLocal, [campo]: e.target.value })
                      }
                      className="rounded-[8px] border px-10 py-8"
                    />
                  </label>
                ))}
                <label className="flex items-center gap-8">
                  <input
                    type="checkbox"
                    checked={formLocal.tieneSalon}
                    onChange={(e) =>
                      setFormLocal({
                        ...formLocal,
                        tieneSalon: e.target.checked,
                      })
                    }
                  />
                  Salón
                </label>
                <label className="flex items-center gap-8">
                  <input
                    type="checkbox"
                    checked={formLocal.tieneDelivery}
                    onChange={(e) =>
                      setFormLocal({
                        ...formLocal,
                        tieneDelivery: e.target.checked,
                      })
                    }
                  />
                  Delivery
                </label>
                <label className="flex items-center gap-8 md:col-span-2">
                  <input
                    type="checkbox"
                    checked={formLocal.activo}
                    onChange={(e) =>
                      setFormLocal({ ...formLocal, activo: e.target.checked })
                    }
                  />
                  Activo
                </label>
                <label className="md:col-span-2">
                  <span className="text-[length:var(--text-pequeno)]">
                    URLs galería (separadas por coma)
                  </span>
                  <input
                    className="mt-6 w-full rounded-[8px] border px-10 py-8"
                    value={normalizarGaleriaImagenes(formLocal.galeriaFotos).join(
                      ', ',
                    )}
                    onChange={(e) =>
                      setFormLocal({
                        ...formLocal,
                        galeriaFotos: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => void guardarLocal()}
                className="mb-20 cursor-pointer rounded-full bg-hoja px-18 py-10 text-white"
              >
                {editandoLocalId ? 'Actualizar local' : 'Crear local'}
              </button>
              <ul className="space-y-12">
                {locales.map((local) => (
                  <li
                    key={local.id}
                    className="flex flex-wrap items-center justify-between gap-8 rounded-[8px] border px-12 py-10"
                  >
                    <span>{local.nombre}</span>
                    <div>
                      <button
                        type="button"
                        className="cursor-pointer text-terracota"
                        onClick={() => {
                          setEditandoLocalId(local.id)
                          setFormLocal({
                            nombre: local.nombre,
                            direccion: local.direccion,
                            enlaceMapa: local.enlaceMapa,
                            horario: local.horario,
                            telefono: local.telefono,
                            tieneSalon: local.tieneSalon,
                            tieneDelivery: local.tieneDelivery,
                            galeriaFotos: normalizarGaleriaImagenes(
                              local.galeriaFotos,
                            ),
                            activo: local.activo,
                          })
                        }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="ml-8 cursor-pointer text-cacao-suave"
                        onClick={() =>
                          void apiEliminarLocal(local.id).then(() =>
                            apiListarLocales().then(setLocales),
                          )
                        }
                      >
                        Eliminar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {pestana === 'carta' && (
            <section className="rounded-[16px] border bg-white p-20">
              <h2 className="mb-16 font-semibold">Platos</h2>
              <div className="mb-20 grid gap-10 md:grid-cols-2">
                <input
                  placeholder="Nombre"
                  value={formPlato.nombre}
                  onChange={(e) =>
                    setFormPlato({ ...formPlato, nombre: e.target.value })
                  }
                  className="rounded-[8px] border px-10 py-8"
                />
                <select
                  value={formPlato.categoria}
                  onChange={(e) =>
                    setFormPlato({
                      ...formPlato,
                      categoria: e.target.value as CategoriaPlato,
                    })
                  }
                  className="rounded-[8px] border px-10 py-8"
                >
                  {CATEGORIAS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  placeholder="Precio S/"
                  value={formPlato.precioSoles || ''}
                  onChange={(e) =>
                    setFormPlato({
                      ...formPlato,
                      precioSoles: Number(e.target.value),
                    })
                  }
                  className="rounded-[8px] border px-10 py-8"
                />
                <input
                  placeholder="URL imagen"
                  value={formPlato.imagenUrl}
                  onChange={(e) =>
                    setFormPlato({ ...formPlato, imagenUrl: e.target.value })
                  }
                  className="rounded-[8px] border px-10 py-8"
                />
                <textarea
                  placeholder="Descripción corta"
                  value={formPlato.descripcionCorta}
                  onChange={(e) =>
                    setFormPlato({
                      ...formPlato,
                      descripcionCorta: e.target.value,
                    })
                  }
                  className="md:col-span-2 rounded-[8px] border px-10 py-8"
                />
                <textarea
                  placeholder="Descripción carta física"
                  value={formPlato.descripcionCarta}
                  onChange={(e) =>
                    setFormPlato({
                      ...formPlato,
                      descripcionCarta: e.target.value,
                    })
                  }
                  className="md:col-span-2 rounded-[8px] border px-10 py-8"
                />
                <input
                  placeholder="Porción"
                  value={formPlato.porcion}
                  onChange={(e) =>
                    setFormPlato({ ...formPlato, porcion: e.target.value })
                  }
                  className="rounded-[8px] border px-10 py-8"
                />
                <input
                  placeholder="Ingredientes (coma)"
                  value={formPlato.ingredientes.join(', ')}
                  onChange={(e) =>
                    setFormPlato({
                      ...formPlato,
                      ingredientes: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="rounded-[8px] border px-10 py-8"
                />
                <input
                  placeholder="Alérgenos (coma)"
                  value={formPlato.alergenos.join(', ')}
                  onChange={(e) =>
                    setFormPlato({
                      ...formPlato,
                      alergenos: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="rounded-[8px] border px-10 py-8 md:col-span-2"
                />
                <label className="flex items-center gap-8">
                  <input
                    type="checkbox"
                    checked={formPlato.disponible ?? true}
                    onChange={(e) =>
                      setFormPlato({
                        ...formPlato,
                        disponible: e.target.checked,
                      })
                    }
                  />
                  Disponible
                </label>
                <label className="flex items-center gap-8">
                  <input
                    type="checkbox"
                    checked={formPlato.mostrarEnHome ?? false}
                    onChange={(e) =>
                      setFormPlato({
                        ...formPlato,
                        mostrarEnHome: e.target.checked,
                      })
                    }
                  />
                  Mostrar en home
                </label>
              </div>
              <button
                type="button"
                onClick={() => void guardarPlato()}
                className="mb-20 cursor-pointer rounded-full bg-terracota px-18 py-10 text-white"
              >
                {editandoPlatoId ? 'Actualizar plato' : 'Crear plato'}
              </button>
              <ul className="space-y-10">
                {platos.map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap justify-between gap-8 rounded-[8px] border px-12 py-10"
                  >
                    <span>
                      {p.nombre} — {formatoSoles(p.precioSoles)} ({p.categoria})
                    </span>
                    <div>
                      <button
                        type="button"
                        className="cursor-pointer text-terracota"
                        onClick={() => {
                          setEditandoPlatoId(p.id)
                          setFormPlato({
                            nombre: p.nombre,
                            categoria: p.categoria,
                            precioSoles: Number(p.precioSoles),
                            descripcionCorta: p.descripcionCorta,
                            descripcionCarta: p.descripcionCarta,
                            ingredientes: p.ingredientes,
                            porcion: p.porcion,
                            alergenos: p.alergenos,
                            imagenUrl: p.imagenUrl,
                            disponible: p.disponible,
                            mostrarEnHome: p.mostrarEnHome,
                            ordenHome: p.ordenHome,
                          })
                        }}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="ml-8 cursor-pointer"
                        onClick={() =>
                          void apiEliminarPlato(p.id).then(() =>
                            apiListarPlatos().then(setPlatos),
                          )
                        }
                      >
                        Eliminar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
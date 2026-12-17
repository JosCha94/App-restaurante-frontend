/**
 * Hooks para cargar datos públicos desde la API con respaldo en src/data/*.
 */
import { useEffect, useState } from 'react'
import { equipo as equipoRespaldo } from '../data/equipo'
import { locales as localesRespaldo } from '../data/locales'
import { platos as platosRespaldo } from '../data/platos'
import {
  apiListarEquipo,
  apiListarLocales,
  apiListarPlatos,
  apiObtenerContenido,
} from '../services/api'
import { mapearLocalDesdeApi, mapearPlatoDesdeApi } from '../services/mapeadores'
import type { PaginaContenidoApi, SlugContenido } from '../types/admin'
import type { Local, MiembroEquipo, Plato } from '../types/pedido'

interface EstadoCarga<T> {
  datos: T
  /** true si los datos provienen del mock local por fallo de red. */
  usandoRespaldo: boolean
  cargando: boolean
}

/**
 * Obtiene el catálogo de platos desde GET /platos o el mock.
 */
export function usePlatosPublicos(): EstadoCarga<Plato[]> {
  const [estado, setEstado] = useState<EstadoCarga<Plato[]>>({
    datos: platosRespaldo,
    usandoRespaldo: true,
    cargando: true,
  })

  useEffect(() => {
    let activo = true
    const cargar = async () => {
      try {
        const lista = await apiListarPlatos()
        if (!activo) {
          return
        }
        setEstado({
          datos: lista.map(mapearPlatoDesdeApi),
          usandoRespaldo: false,
          cargando: false,
        })
      } catch {
        if (activo) {
          setEstado({
            datos: platosRespaldo,
            usandoRespaldo: true,
            cargando: false,
          })
        }
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [])

  return estado
}

/**
 * Platos marcados para portada (mostrarEnHome) ordenados por ordenHome.
 */
export function usePlatosDestacados(): EstadoCarga<Plato[]> {
  const [estado, setEstado] = useState<EstadoCarga<Plato[]>>({
    datos: platosRespaldo.slice(0, 6),
    usandoRespaldo: true,
    cargando: true,
  })

  useEffect(() => {
    let activo = true
    const cargar = async () => {
      try {
        const lista = await apiListarPlatos({ mostrarEnHome: true })
        if (!activo) {
          return
        }
        const mapeados = lista.map(mapearPlatoDesdeApi)
        setEstado({
          datos: mapeados.length > 0 ? mapeados : platosRespaldo.slice(0, 6),
          usandoRespaldo: false,
          cargando: false,
        })
      } catch {
        if (activo) {
          setEstado({
            datos: platosRespaldo.slice(0, 6),
            usandoRespaldo: true,
            cargando: false,
          })
        }
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [])

  return estado
}

/**
 * Lista sedes activas desde GET /locales con respaldo estático.
 */
export function useLocalesPublicos(): EstadoCarga<Local[]> {
  const [estado, setEstado] = useState<EstadoCarga<Local[]>>({
    datos: localesRespaldo,
    usandoRespaldo: true,
    cargando: true,
  })

  useEffect(() => {
    let activo = true
    const cargar = async () => {
      try {
        const lista = await apiListarLocales()
        if (!activo) {
          return
        }
        setEstado({
          datos: lista.map(mapearLocalDesdeApi),
          usandoRespaldo: false,
          cargando: false,
        })
      } catch {
        if (activo) {
          setEstado({
            datos: localesRespaldo,
            usandoRespaldo: true,
            cargando: false,
          })
        }
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [])

  return estado
}

/**
 * Miembros del equipo desde GET /equipo con respaldo estático.
 */
export function useEquipoPublico(): EstadoCarga<MiembroEquipo[]> {
  const [estado, setEstado] = useState<EstadoCarga<MiembroEquipo[]>>({
    datos: equipoRespaldo,
    usandoRespaldo: true,
    cargando: true,
  })

  useEffect(() => {
    let activo = true
    const cargar = async () => {
      try {
        const lista = await apiListarEquipo()
        if (!activo) {
          return
        }
        setEstado({
          datos: lista.map((m) => ({
            id: String(m.id),
            nombre: m.nombre,
            cargo: m.cargo,
            descripcion: m.descripcion,
            foto: m.fotoUrl,
          })),
          usandoRespaldo: false,
          cargando: false,
        })
      } catch {
        if (activo) {
          setEstado({
            datos: equipoRespaldo,
            usandoRespaldo: true,
            cargando: false,
          })
        }
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [])

  return estado
}

/**
 * Carga JSON de una página pública por slug con objeto vacío si falla.
 */
export function useContenidoPublico(slug: SlugContenido): {
  pagina: PaginaContenidoApi | null
  contenido: Record<string, unknown>
  usandoRespaldo: boolean
  cargando: boolean
} {
  const [pagina, setPagina] = useState<PaginaContenidoApi | null>(null)
  const [usandoRespaldo, setUsandoRespaldo] = useState(true)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    let activo = true
    const cargar = async () => {
      setCargando(true)
      try {
        const respuesta = await apiObtenerContenido(slug)
        if (!activo) {
          return
        }
        setPagina(respuesta)
        setUsandoRespaldo(false)
      } catch {
        if (activo) {
          setPagina(null)
          setUsandoRespaldo(true)
        }
      } finally {
        if (activo) {
          setCargando(false)
        }
      }
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [slug])

  const contenido = (pagina?.contenido as Record<string, unknown>) ?? {}

  return { pagina, contenido, usandoRespaldo, cargando }
}
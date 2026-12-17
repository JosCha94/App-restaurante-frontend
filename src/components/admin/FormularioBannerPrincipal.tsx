/**
 * Formulario reutilizable del bloque CMS "Banner principal" (home, nosotros).
 */
import {
  CAMPOS_BANNER_NOSOTROS,
  CAMPOS_BANNER_PRINCIPAL,
} from '../../utils/contenidoBanner'

interface FormularioBannerPrincipalProps {
  /** home: banner completo; nosotros: solo título, texto e imagen. */
  variante?: 'home' | 'nosotros'
  /** Lee un campo anidado del estado contenido del editor. */
  leer: (ruta: string[], defecto?: string) => string
  /** Escribe un valor en la ruta indicada dentro de contenido. */
  actualizarContenido: (ruta: string[], valor: unknown) => void
}

/**
 * Renderiza los inputs del banner según la página editada.
 */
export function FormularioBannerPrincipal({
  variante = 'home',
  leer,
  actualizarContenido,
}: FormularioBannerPrincipalProps) {
  const campos =
    variante === 'nosotros' ? CAMPOS_BANNER_NOSOTROS : CAMPOS_BANNER_PRINCIPAL

  return (
    <div className="space-y-16">
      <h2 className="font-semibold">Banner principal</h2>
      {campos.map(({ ruta, etiqueta, multilinea }) =>
        multilinea ? (
          <label key={ruta.join('.')} className="flex flex-col gap-6">
            <span className="text-[length:var(--text-pequeno)]">{etiqueta}</span>
            <textarea
              rows={5}
              value={leer(ruta)}
              onChange={(e) => actualizarContenido(ruta, e.target.value)}
              className="rounded-[10px] border px-12 py-10"
            />
          </label>
        ) : (
          <label key={ruta.join('.')} className="flex flex-col gap-6">
            <span className="text-[length:var(--text-pequeno)]">{etiqueta}</span>
            <input
              value={leer(ruta)}
              onChange={(e) => actualizarContenido(ruta, e.target.value)}
              className="rounded-[10px] border px-12 py-10"
            />
          </label>
        ),
      )}
    </div>
  )
}
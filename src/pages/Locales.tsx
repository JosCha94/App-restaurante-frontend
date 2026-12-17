import { useContenidoPublico, useLocalesPublicos } from '../hooks/useDatosPublicos'

/** Muestra cada sede con datos de GET /locales y textos de contenido. */
export function Locales() {
  const { contenido } = useContenidoPublico('locales')
  const { datos: locales } = useLocalesPublicos()

  const introduccion =
    typeof contenido.introduccion === 'string'
      ? contenido.introduccion
      : 'Elige la sede más cercana. Cada local conserva la misma carta y estándares de calidad, con ambientes pensados para compartir en familia o con amigos.'

  return (
    <div className="mx-auto max-w-[1200px] px-16 py-32 md:px-32 md:py-48">
      <h1 className="mb-8 text-[length:var(--text-display)] font-bold text-cacao">
        Nuestros locales
      </h1>
      <p className="mb-32 max-w-[640px] text-[length:var(--text-cuerpo)] text-cacao-suave md:mb-40">
        {introduccion}
      </p>

      <ul className="flex flex-col gap-32 md:gap-48">
        {locales.map((local) => (
          <li
            key={local.id}
            className="overflow-hidden rounded-[24px] border border-arena-oscura bg-white shadow-sm"
          >
            <div className="grid md:grid-cols-2">
              <div className="grid grid-cols-2 gap-2">
                {local.imagenes.map((src, indice) => (
                  <img
                    key={`${local.id}-img-${indice}`}
                    src={src}
                    alt={`${local.nombre} — foto ${indice + 1}`}
                    className={[
                      'aspect-[4/3] w-full object-cover',
                      indice === 0 ? 'col-span-2' : '',
                    ].join(' ')}
                    loading="lazy"
                  />
                ))}
              </div>
              <div className="flex flex-col gap-16 p-20 md:p-32">
                <h2 className="text-[length:var(--text-subtitulo)] font-bold text-cacao md:text-[length:var(--text-titulo)]">
                  {local.nombre}
                </h2>
                <dl className="space-y-12 text-[length:var(--text-cuerpo)]">
                  <div>
                    <dt className="font-semibold text-cacao">Dirección</dt>
                    <dd className="text-cacao-suave">{local.direccion}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-cacao">Horario</dt>
                    <dd className="text-cacao-suave">{local.horario}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-cacao">Teléfono</dt>
                    <dd>
                      <a
                        href={`tel:${local.telefono.replace(/\s/g, '')}`}
                        className="text-terracota hover:underline"
                      >
                        {local.telefono}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-cacao">Ubicación</dt>
                    <dd>
                      <a
                        href={local.enlaceMapa}
                        target="_blank"
                        rel="noreferrer"
                        className="text-terracota hover:underline"
                      >
                        Ver en mapa
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-cacao">Servicios</dt>
                    <dd className="flex flex-wrap gap-8 pt-4">
                      {local.salon && (
                        <span className="rounded-full bg-hoja/15 px-12 py-6 text-[length:var(--text-pequeno)] font-medium text-hoja">
                          Salón
                        </span>
                      )}
                      {local.delivery && (
                        <span className="rounded-full bg-oro/25 px-12 py-6 text-[length:var(--text-pequeno)] font-medium text-cacao">
                          Delivery
                        </span>
                      )}
                      {!local.delivery && (
                        <span className="rounded-full bg-arena-oscura px-12 py-6 text-[length:var(--text-pequeno)] text-cacao-suave">
                          Sin delivery en esta sede
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
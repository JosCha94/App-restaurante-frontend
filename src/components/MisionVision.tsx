interface MisionVisionProps {
  /** true: resumen en Inicio; false: texto completo en Nosotros */
  compacto?: boolean
}

/**
 * Bloque reutilizable de misión y visión del restaurante.
 * El modo compacto muestra 2–3 líneas; el completo dos tarjetas extensas.
 */
export function MisionVision({ compacto = false }: MisionVisionProps) {
  if (compacto) {
    return (
      <section
        className="rounded-[20px] border border-arena-oscura bg-white/60 p-20 md:p-28"
        aria-labelledby="mision-vision-resumen"
      >
        <h2
          id="mision-vision-resumen"
          className="mb-12 text-[length:var(--text-subtitulo)] font-semibold text-cacao"
        >
          Misión y visión
        </h2>
        <p className="mb-8 text-[length:var(--text-cuerpo)] text-cacao-suave">
          <strong className="text-cacao">Misión: </strong>
          Compartir la riqueza de la gastronomía peruana con servicio cálido y
          platos honestos, hechos con productos de calidad.
        </p>
        <p className="text-[length:var(--text-cuerpo)] text-cacao-suave">
          <strong className="text-cacao">Visión: </strong>
          Ser el restaurante de referencia en Lima por sabor, consistencia y
          experiencia en salón y delivery.
        </p>
      </section>
    )
  }

  return (
    <section
      className="grid gap-20 md:grid-cols-2 md:gap-32"
      aria-labelledby="mision-vision-completo"
    >
      <h2 id="mision-vision-completo" className="sr-only">
        Misión y visión completas
      </h2>
      <article className="rounded-[20px] border border-arena-oscura bg-white/70 p-24 md:p-32">
        <h3 className="mb-12 text-[length:var(--text-subtitulo)] font-semibold text-terracota">
          Nuestra misión
        </h3>
        <p className="text-[length:var(--text-cuerpo)] text-cacao-suave">
          En Sabor del Valle cocinamos para acercar tradición y creatividad a
          cada mesa. Seleccionamos proveedores locales, respetamos tiempos de
          cocción y capacitamos a nuestro equipo para que cada visita sea
          memorable. Queremos que nuestros clientes se sientan en casa, ya sea
          en el salón o esperando su delivery con la misma calidad de siempre.
        </p>
      </article>
      <article className="rounded-[20px] border border-arena-oscura bg-white/70 p-24 md:p-32">
        <h3 className="mb-12 text-[length:var(--text-subtitulo)] font-semibold text-hoja">
          Nuestra visión
        </h3>
        <p className="text-[length:var(--text-cuerpo)] text-cacao-suave">
          Aspiramos a consolidarnos como una cadena reconocida por la excelencia
          culinaria peruana, la sostenibilidad en nuestros procesos y la
          innovación responsable en la carta. Buscamos abrir nuevas sedes
          manteniendo el sello artesanal que nos distingue desde el primer día.
        </p>
      </article>
    </section>
  )
}
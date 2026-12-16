import { Link } from 'react-router-dom'

/** Pie de página con contacto, horarios, redes y enlaces rápidos a carta y locales. */
export function Footer() {
  return (
    <footer className="mt-auto border-t border-arena-oscura bg-cacao text-arena">
      <div className="mx-auto grid max-w-[1200px] gap-24 px-16 py-32 md:grid-cols-3 md:gap-32 md:px-32 md:py-40">
        <div>
          <div className="mb-12 flex items-center gap-12">
            <img
              src="/imagenes/logo.avif"
              alt=""
              className="h-36 w-36 rounded-full object-cover"
              width={36}
              height={36}
            />
            <p className="text-[length:var(--text-subtitulo)] font-semibold">
              Sabor del Valle
            </p>
          </div>
          <p className="text-[length:var(--text-cuerpo)] text-arena/90">
            Cocina peruana de autor con ingredientes frescos y el cariño de
            siempre. Reserva o pide desde nuestra carta en línea.
          </p>
        </div>

        <div>
          <h2 className="mb-12 text-[length:var(--text-subtitulo)] font-semibold text-oro-claro">
            Contacto
          </h2>
          <ul className="space-y-8 text-[length:var(--text-cuerpo)]">
            <li>
              <span className="text-arena/70">Central: </span>
              <a href="tel:+5114467820" className="hover:text-oro-claro">
                +51 1 446 7820
              </a>
            </li>
            <li>
              <span className="text-arena/70">Correo: </span>
              <a
                href="mailto:hola@sabordelvalle.pe"
                className="hover:text-oro-claro"
              >
                hola@sabordelvalle.pe
              </a>
            </li>
            <li className="pt-4 text-arena/80">
              Lun–Dom: 12:00 – 22:30 (según sede)
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-12 text-[length:var(--text-subtitulo)] font-semibold text-oro-claro">
            Redes y enlaces
          </h2>
          <ul className="space-y-8 text-[length:var(--text-cuerpo)]">
            <li>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-oro-claro"
              >
                Instagram
              </a>
            </li>
            <li>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-oro-claro"
              >
                Facebook
              </a>
            </li>
            <li>
              <Link to="/carta" className="hover:text-oro-claro">
                Ver carta
              </Link>
            </li>
            <li>
              <Link to="/locales" className="hover:text-oro-claro">
                Nuestros locales
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-cacao-suave py-16 text-center text-[length:var(--text-pequeno)] text-arena/60">
        © {new Date().getFullYear()} Sabor del Valle. Todos los derechos
        reservados.
      </p>
    </footer>
  )
}
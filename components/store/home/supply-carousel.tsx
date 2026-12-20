'use client'

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Pista deslizable para la banda de abastecimiento.
 *
 * Es scroll-snap del navegador, no una librería: así funciona sin JavaScript,
 * se arrastra con el dedo en móvil y responde al teclado sin que haya que
 * programarlo. Las flechas son un añadido para ratón, y por eso solo aparecen
 * cuando hay para dónde ir y en pantallas donde no hay gesto de deslizar.
 *
 * Las diapositivas llegan como children desde el servidor: así las consultas
 * y las fotos siguen renderizándose allá y aquí solo vive el desplazamiento.
 */
export function SupplyCarousel({ children, label }: { children: React.ReactNode; label: string }) {
  const pista = useRef<HTMLUListElement>(null)
  // A dónde va el desplazamiento que está en curso. Sin esto, dos clics
  // seguidos avanzan una sola diapositiva: el segundo scrollBy se calcula
  // sobre la posición a medio camino y el navegador los funde en uno.
  const destino = useRef<number | null>(null)
  const [puede, setPuede] = useState({ izq: false, der: false })

  const revisar = useCallback(() => {
    const el = pista.current
    if (!el) return
    // Llegó: se suelta el destino para que el siguiente clic parta de aquí.
    if (destino.current !== null && Math.abs(el.scrollLeft - destino.current) < 2) destino.current = null
    // El margen de 2 px evita que un redondeo deje la flecha encendida al final.
    setPuede({
      izq: el.scrollLeft > 2,
      der: el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
    })
  }, [])

  useEffect(() => {
    const el = pista.current
    if (!el) return
    revisar()
    const observador = new ResizeObserver(revisar)
    observador.observe(el)
    return () => observador.disconnect()
  }, [revisar])

  const mover = (sentido: 1 | -1) => {
    const el = pista.current
    if (!el) return
    const primera = el.firstElementChild as HTMLElement | null
    // Un paso = el ancho de una diapositiva más la separación real entre dos.
    const segunda = primera?.nextElementSibling as HTMLElement | null
    const paso = primera ? (segunda ? segunda.offsetLeft - primera.offsetLeft : primera.offsetWidth) : el.clientWidth
    const tope = el.scrollWidth - el.clientWidth
    const nuevo = Math.max(0, Math.min(tope, (destino.current ?? el.scrollLeft) + paso * sentido))
    destino.current = nuevo
    el.scrollTo({ left: nuevo, behavior: 'smooth' })
  }

  return (
    <div className="relative">
      <ul
        ref={pista}
        onScroll={revisar}
        // Si el usuario agarra la pista, manda él: el destino que llevábamos
        // apuntado deja de valer.
        onPointerDown={() => {
          destino.current = null
        }}
        role="region"
        aria-label={label}
        tabIndex={0}
        // scroll-pl-4 compensa el sangrado: sin él el anclaje de la primera
        // diapositiva cae en 16 px y la flecha izquierda nace encendida.
        className="-mx-4 flex snap-x snap-mandatory scroll-pl-4 gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-cyan [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>

      {/* Fuera del flujo y sin hueco reservado: en móvil no existen y la pista
          ocupa todo el ancho. */}
      <div className="pointer-events-none absolute -top-14 right-0 hidden gap-2 lg:flex">
        {([-1, 1] as const).map((sentido) => {
          const activa = sentido === -1 ? puede.izq : puede.der
          const Icono = sentido === -1 ? ChevronLeftIcon : ChevronRightIcon
          return (
            <button
              key={sentido}
              type="button"
              onClick={() => mover(sentido)}
              disabled={!activa}
              aria-label={sentido === -1 ? 'Ver las líneas anteriores' : 'Ver las líneas siguientes'}
              className="pointer-events-auto flex size-10 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-brand-cyan hover:bg-white/10 disabled:pointer-events-none disabled:opacity-25"
            >
              <Icono className="size-5" aria-hidden="true" />
            </button>
          )
        })}
      </div>
    </div>
  )
}

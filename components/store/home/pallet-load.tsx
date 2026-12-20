import { ProductImage } from '@/components/store/product-image'
import { cn } from '@/lib/utils'

/**
 * Carga paletizada: mercancía del catálogo apilada sobre una estiba y envuelta
 * en film estirable.
 *
 * El cliente pidió que la sección se vea logística, con producto paletizado y
 * el film a la vista. Fotos así no existen en el proyecto —el catálogo son
 * recortes sobre blanco— y no se pueden inventar ni tomar de un banco ajeno,
 * así que la estiba, la sombra y el film se dibujan aquí, y lo que va encima
 * es mercancía real de KOVEX.
 *
 * El film es un filtro de verdad (backdrop-filter, en .stretch-film), no un
 * degradado pintado encima: desatura y difumina apenas lo que cubre, y eso es
 * lo que lo hace leer como plástico y no como un reflejo.
 *
 * Decorativo de punta a punta: cada producto ya tiene su enlace propio en el
 * home, y nombrarlos aquí solo agregaría ruido a un lector de pantalla.
 */

const VARIANTES = {
  /** Montaje grande de la banda: estiba completa, vista de frente. */
  hero: {
    maximo: 6,
    estiba: 'h-7',
    /** Separación del film al borde inferior: deja ver la estiba menos su
     *  tablero superior, que es donde se ancla la primera vuelta del rollo. */
    film: 'bottom-[22px]',
    relleno: 'p-4',
    sizes: '(max-width: 1024px) 30vw, 150px',
  },
  /** Miniatura de cada ficha: la misma carga, más corta. */
  ficha: {
    maximo: 4,
    estiba: 'h-4',
    film: 'bottom-[11px]',
    relleno: 'p-2.5',
    sizes: '(max-width: 640px) 35vw, 110px',
  },
} as const

export function PalletLoad({
  images,
  variant,
  className,
}: {
  images: (string | null)[]
  variant: keyof typeof VARIANTES
  className?: string
}) {
  const v = VARIANTES[variant]
  // La carga se arma en dos columnas, así que el número de cajas tiene que ser
  // par: uno impar deja un hueco que se lee como caja faltante, no como estilo.
  const cuantas = Math.min(images.length, v.maximo)
  const cajas = images.slice(0, cuantas - (cuantas % 2))
  if (cajas.length < 2) return null

  return (
    <figure className={cn('relative', className)} aria-hidden="true">
      <div className="relative">
        {/* Las cajas. El filete oscuro entre ellas hace de canto. */}
        <div className="grid grid-cols-2 gap-px bg-brand-navy-700">
          {cajas.map((src, i) => (
            <div key={`${src ?? 'sin-foto'}-${i}`} className="relative aspect-square bg-white">
              <ProductImage src={src} alt="" sizes={v.sizes} className={v.relleno} />
            </div>
          ))}
        </div>

        <Estiba className={v.estiba} />

        {/* El film se pinta al final para quedar por encima de todo, y sobresale
            unos píxeles: la lámina siempre queda más ancha que la carga que
            aprieta. */}
        <span className={cn('stretch-film pointer-events-none absolute -inset-x-1 -top-1 rounded-[3px]', v.film)} />

        {variant === 'hero' ? <Etiqueta /> : null}
      </div>

      {/* Sombra de contacto contra el piso de bodega. */}
      <span className="mx-auto -mt-0.5 block h-2.5 w-[88%] rounded-[50%] bg-black/45 blur-[6px]" />
    </figure>
  )
}

/**
 * Estiba de madera, vista de frente.
 *
 * `preserveAspectRatio="none"` para que acompañe el ancho de la carga: aquí
 * solo hay rectángulos, y estirarlos a lo ancho no deforma nada reconocible.
 */
function Estiba({ className }: { className?: string }) {
  return (
    <svg className={cn('block w-full', className)} viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true">
      {/* Tablero superior, con el canto iluminado. */}
      <rect width="300" height="7.5" fill="#8a6c4a" />
      <rect width="300" height="1.5" fill="#a5855f" />
      {/* El hueco por donde entran las uñas del montacargas, y los tres tacos. */}
      <rect y="7.5" width="300" height="18" fill="#241b12" />
      <rect x="4" y="7.5" width="40" height="18" fill="#5c472f" />
      <rect x="130" y="7.5" width="40" height="18" fill="#5c472f" />
      <rect x="256" y="7.5" width="40" height="18" fill="#5c472f" />
      {/* Patín inferior. */}
      <rect y="25.5" width="300" height="8" fill="#7c6042" />
      <rect y="31.5" width="300" height="2.5" fill="#43331f" />
    </svg>
  )
}

/** Anchos de las barras del código. Fijos: sortearlos en el render rompería la
 *  hidratación, porque el servidor y el navegador sortearían distinto. */
const BARRAS = [1, 2, 1, 1, 3, 1, 2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2, 1, 1]

/** Rótulo de despacho pegado sobre el film. Sin números: un consecutivo
 *  inventado se leería como un dato real del cliente. */
function Etiqueta() {
  return (
    <span className="absolute bottom-[34px] left-3 w-[5.6rem] -rotate-[1.5deg] rounded-[2px] bg-white/95 p-1.5 shadow-lg shadow-black/40">
      <span className="block font-display text-[0.5rem] tracking-[0.18em] text-brand-navy uppercase">Kovex</span>
      <span className="mt-0.5 block text-[0.44rem] leading-tight text-brand-navy/55 uppercase">
        Carga consolidada
      </span>
      <span className="mt-1 flex h-2.5 items-stretch gap-px">
        {BARRAS.map((ancho, i) => (
          <span key={i} className="bg-brand-navy" style={{ width: `${ancho}px` }} />
        ))}
      </span>
    </span>
  )
}

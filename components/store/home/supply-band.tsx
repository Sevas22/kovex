import type { LucideIcon } from 'lucide-react'
import { ArrowRightIcon, CalendarClockIcon, PackageIcon, ReceiptTextIcon } from 'lucide-react'
import Link from 'next/link'
import { PalletLoad } from './pallet-load'
import { WhatsAppIcon } from '@/components/brand/whatsapp-icon'
import { Button } from '@/components/ui/button'
import type { CatalogFigures } from '@/lib/server/catalog'
import type { Department, ProductSummary } from '@/lib/types'

/**
 * Banda de abastecimiento, sobre el concepto que mandó el cliente.
 *
 * El mockup venía en naranja sobre azul. Aquí el acento es el celeste de marca
 * sobre el azul profundo: es la pareja que ya usan el hero y el monograma.
 * Meter el naranja habría abierto un tercer color de acento en una paleta que
 * solo tiene dos.
 *
 * Una línea por departamento real, que es lo que pidió el cliente: el beneficio
 * de comprarla aquí. La versión anterior traía tres líneas —HORECA, maquinaria
 * industrial, embalaje— que no existen como categoría y enlazaban a una
 * búsqueda; se fueron. Si el cliente quiere anunciar esas tres, lo correcto es
 * crearlas como departamento y que entren aquí solas.
 *
 * Esa lista va en texto, sin foto, y no por ahorro: la reja de departamentos
 * con foto es `DepartmentGrid`, y está dos secciones más abajo en el mismo
 * home. Repetir aquí las mismas seis tarjetas con una estiba ilustrada encima
 * era decir dos veces lo mismo, la segunda peor: a 124 px, cuatro fotos de
 * producto distintas se leen como una mancha, y los productos sin foto metían
 * el monograma de relleno dentro del montaje. Lo paletizado se sostiene con un
 * solo montaje grande, que es donde se alcanza a ver de qué está hecho.
 */

/**
 * El beneficio de comprar cada línea en KOVEX, no la descripción del
 * departamento (esa ya está en su propia página).
 *
 * Todos rondan los ochenta caracteres a propósito: entran en dos renglones y
 * las filas quedan parejas. Son textos de venta, no datos del catálogo: hay
 * que pasárselos al cliente antes de publicar.
 */
const BENEFICIOS: Record<string, string> = {
  agro: 'Insumos y equipo de campo, con precio por escala y despacho coordinado a finca.',
  desechables: 'Empaque para restaurantes, cafeterías y operaciones de alto consumo diario.',
  electro: 'Línea blanca y electrodomésticos para dotación, hotelería y reventa.',
  ferreteria: 'Reposición de obra y mantenimiento, con pedido recurrente y despacho programado.',
  hogar: 'Surtido de hogar consolidado en un solo despacho, para punto de venta o dotación.',
  maquinaria: 'Equipo de planta y taller, con asesoría técnica y repuesto disponible.',
  tecnologia: 'Tecnología de oficina y punto de venta, con garantía de proveedor.',
}

const BENEFICIO_GENERAL = 'Compra por volumen o por unidad, con factura electrónica y despacho programado.'

/** Lo que diferencia a un proveedor de empresa de uno de mostrador. */
const PRUEBAS: { icon: LucideIcon; text: string }[] = [
  { icon: ReceiptTextIcon, text: 'Facturación electrónica' },
  { icon: CalendarClockIcon, text: 'Despacho programado' },
  { icon: PackageIcon, text: 'Venta por volumen y por unidad' },
]

export function SupplyBand({
  whatsappUrl,
  departments,
  figures,
  products = [],
}: {
  whatsappUrl: string
  departments: Department[]
  figures: CatalogFigures
  /** Para el montaje: fotos del propio catálogo, porque el collage del mockup
   *  no existe como archivo y no se puede inventar. */
  products?: ProductSummary[]
}) {
  return (
    // Sin `overflow-hidden`: crea un contenedor de scroll, y el reveal usa
    // animation-timeline: view(), que mide contra el ancestro desplazable más
    // cercano. Con él las tarjetas se congelaban a media opacidad y nunca
    // terminaban de aparecer.
    <section className="relative bg-brand-navy text-white">
      {/* Esquina a 45°, el mismo recurso de las tarjetas de departamento. La
          diagonal de lado a lado del hero aquí no sirve: allá muere contra el
          borde de una foto, acá cruza el texto y se lee como un rayón. */}
      <svg
        className="pointer-events-none absolute top-0 right-0 hidden size-72 lg:block"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <polygon points="100,0 100,100 0,0" fill="var(--brand-navy-800)" />
        <polygon points="6,0 100,94 100,100 0,0" fill="var(--brand-cyan)" opacity="0.7" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,32%)]">
          <div>
            <p className="reveal flex items-center gap-2.5 text-[0.7rem] font-semibold tracking-[0.25em] text-brand-cyan uppercase">
              <span aria-hidden="true" className="inline-block size-1.5 rotate-45 bg-brand-cyan" />
              Abastecimiento para empresas
            </p>

            {/* Un solo resaltado. Con cuatro, el ojo no sabe cuál es la idea. */}
            <h2 className="reveal mt-5 font-display text-[1.6rem] leading-[1.12] text-balance uppercase sm:text-[2.1rem] xl:text-[2.45rem]">
              Abastecimiento <span className="text-brand-cyan">consolidado</span> para empresas y operaciones de alto
              consumo
            </h2>

            {/* Franja con filetes: suelta, la lista se perdía y el contador
                quedaba huérfano al final de un renglón. */}
            <ul className="reveal mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-white/12 py-4 text-sm text-white/70">
              {PRUEBAS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2">
                  <Icon className="size-4 shrink-0 text-brand-cyan" strokeWidth={1.75} aria-hidden="true" />
                  {text}
                </li>
              ))}
              <li className="ml-auto font-semibold tracking-wide text-brand-cyan tabular">
                +{figures.products.toLocaleString('es-CO')} referencias
              </li>
            </ul>

            <div className="reveal mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button
                size="xl"
                className="chamfer justify-center pr-7 transition-transform hover:-translate-y-0.5 sm:justify-start"
                nativeButton={false}
                render={<a href={whatsappUrl} target="_blank" rel="noopener noreferrer" />}
              >
                <WhatsAppIcon data-icon="inline-start" />
                Cotizar para empresas
              </Button>
              <Button
                size="xl"
                variant="outline"
                className="justify-center border-white/35 bg-transparent text-white transition-transform hover:-translate-y-0.5 hover:border-white hover:bg-white/10 hover:text-white sm:justify-start"
                nativeButton={false}
                render={<Link href="/catalogo" />}
              >
                Comprar al detal
                <ArrowRightIcon
                  data-icon="inline-end"
                  className="transition-transform group-hover/button:translate-x-0.5"
                />
              </Button>
            </div>
          </div>

          {/* El montaje no entra en móvil: ahí se encogería hasta volverse un
              adorno ilegible y solo alargaría el scroll. */}
          <PalletLoad
            variant="hero"
            images={products.slice(0, 6).map((p) => p.image)}
            className="reveal mx-auto hidden w-full max-w-[280px] lg:block"
          />
        </div>

        {/* Las líneas, con su beneficio y su volumen. Filetes en vez de cajas:
            es un índice de capacidades, no una segunda vitrina. */}
        {/* Entra de una, no escalonada: el escalonado está calibrado para rejas
            altas con foto, y sobre una lista compacta deja el último renglón
            casi invisible mientras los demás ya se leen. */}
        <ul className="reveal mt-14 grid border-t border-white/12 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3 lg:gap-x-14">
          {departments.map((d) => (
            <li key={d.slug} className="border-b border-white/12">
              <Link href={`/catalogo/${d.slug}`} className="group block py-5">
                <div className="flex items-baseline gap-3">
                  <h3 className="font-display text-[0.82rem] leading-tight uppercase transition-colors group-hover:text-brand-cyan">
                    {d.name}
                  </h3>
                  <span className="ml-auto shrink-0 text-[0.68rem] text-white/35 tabular">
                    {d.productCount.toLocaleString('es-CO')} ref.
                  </span>
                </div>
                {/* El recorte es una red: si mañana entra un departamento sin
                    beneficio escrito, su descripción no descuadra la fila. */}
                <p className="mt-2 line-clamp-2 text-[0.82rem] leading-relaxed text-white/55">
                  {BENEFICIOS[d.slug] ?? d.description ?? BENEFICIO_GENERAL}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

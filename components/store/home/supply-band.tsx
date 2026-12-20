import type { LucideIcon } from 'lucide-react'
import { ArrowRightIcon, CalendarClockIcon, PackageIcon, ReceiptTextIcon } from 'lucide-react'
import Link from 'next/link'
import { PalletLoad } from './pallet-load'
import { SupplyCarousel } from './supply-carousel'
import { WhatsAppIcon } from '@/components/brand/whatsapp-icon'
import { ProductImage } from '@/components/store/product-image'
import { Button } from '@/components/ui/button'
import type { CatalogFigures, ProductThumb } from '@/lib/server/catalog'
import type { Department, ProductSummary } from '@/lib/types'

/**
 * Banda de abastecimiento, sobre el concepto que mandó el cliente.
 *
 * El mockup venía en naranja sobre azul. Aquí el acento es el celeste de marca
 * sobre el azul profundo: es la pareja que ya usan el hero y el monograma.
 * Meter el naranja habría abierto un tercer color de acento en una paleta que
 * solo tiene dos.
 *
 * Una diapositiva por departamento real: qué gana la operación comprando esa
 * línea aquí, y tres productos de verdad de esa misma línea. La versión
 * anterior traía tres líneas inventadas —HORECA, maquinaria industrial,
 * embalaje— que no existen como categoría; se fueron. Si el cliente quiere
 * anunciar esas tres, lo correcto es crearlas como departamento y que entren
 * aquí solas.
 *
 * Va en carrusel y no en reja por dos razones. Una, la reja de departamentos
 * con foto ya existe dos secciones más abajo (`DepartmentGrid`): repetirla
 * arriba era decir dos veces lo mismo. Y dos, una reja de siete obliga a
 * dejar un hueco en la última fila; la pista deslizante crece sin descuadrarse
 * cuando el cliente abra la octava línea.
 */

/**
 * Lo que gana la operación comprando cada línea en KOVEX, no la descripción
 * del departamento (esa ya está en su propia página).
 *
 * Todos rondan los ochenta caracteres a propósito: entran en tres renglones y
 * las diapositivas quedan parejas. Son textos de venta, no datos del catálogo:
 * hay que pasárselos al cliente antes de publicar.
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
  lineProducts = {},
}: {
  whatsappUrl: string
  departments: Department[]
  figures: CatalogFigures
  /** Para el montaje: fotos del propio catálogo, porque el collage del mockup
   *  no existe como archivo y no se puede inventar. */
  products?: ProductSummary[]
  /** Productos de cada departamento, por slug, para su diapositiva. */
  lineProducts?: Record<string, ProductThumb[]>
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

        <div className="reveal mt-16">
          {/* El encabezado también deja el renglón donde se apoyan las flechas.
              El hueco solo en lg, que es donde las flechas existen: en móvil
              partía el título en tres renglones para nada. */}
          <h3 className="mb-6 font-display text-[0.95rem] uppercase sm:text-[1.1rem] lg:pr-28">
            Lo que gana tu operación, línea por línea
          </h3>

          <SupplyCarousel label="Líneas de abastecimiento">
            {departments.map((d) => {
              const vitrina = lineProducts[d.slug] ?? []
              return (
                <li key={d.slug} className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[31.6%]">
                  <div className="flex h-full flex-col rounded-lg border border-white/12 bg-white/[0.03] p-6 transition-colors hover:border-brand-cyan/40">
                    <div className="flex items-baseline gap-3">
                      <h4 className="font-display text-[0.85rem] leading-tight uppercase">{d.name}</h4>
                      <span className="ml-auto shrink-0 text-[0.68rem] text-white/35 tabular">
                        {d.productCount.toLocaleString('es-CO')} ref.
                      </span>
                    </div>

                    {/* El recorte es una red: si mañana entra un departamento
                        sin beneficio escrito, su descripción no descuadra la
                        diapositiva. */}
                    <p className="mt-3 line-clamp-3 text-[0.85rem] leading-relaxed text-white/60">
                      {BENEFICIOS[d.slug] ?? d.description ?? BENEFICIO_GENERAL}
                    </p>

                    {/* Fotos reales de la línea, sobre blanco porque así vienen
                        del catálogo. Solo entran productos que tienen foto. */}
                    {vitrina.length > 0 ? (
                      <ul className="mt-5 grid grid-cols-3 gap-2">
                        {vitrina.map((p) => (
                          <li key={p.slug}>
                            <Link
                              href={`/producto/${p.slug}`}
                              title={p.name}
                              className="block overflow-hidden rounded-md bg-white transition-transform duration-300 hover:-translate-y-0.5"
                            >
                              <div className="relative aspect-square">
                                <ProductImage
                                  src={p.image}
                                  alt={p.name}
                                  sizes="(max-width: 640px) 25vw, 120px"
                                  className="p-2"
                                />
                              </div>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <Link
                      href={`/catalogo/${d.slug}`}
                      className="group/linea mt-auto flex items-center gap-1.5 pt-5 text-xs font-semibold text-brand-cyan"
                    >
                      Ver línea
                      <ArrowRightIcon
                        className="size-3.5 transition-transform group-hover/linea:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </li>
              )
            })}
          </SupplyCarousel>
        </div>
      </div>
    </section>
  )
}

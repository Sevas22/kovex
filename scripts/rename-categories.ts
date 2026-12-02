/**
 * Renombra las categorías al vocabulario de KOVEX.
 *
 *   pnpm categorias:renombrar            muestra el plan
 *   pnpm categorias:renombrar --aplicar  lo ejecuta
 *   pnpm categorias:renombrar --revertir vuelve a los nombres anteriores
 *
 * El árbol se importó con las etiquetas de Texcomercial y se le notaba:
 * «Repuestos haceb» y «Repuestos oster» nombran secciones suyas con marca y en
 * minúscula, «Cartonplast» es una marca usada como categoría, «Electro menores»
 * es jerga interna y «Profesionales» no significa nada para un comprador.
 *
 * Se cambia el nombre visible y NO el slug: las URLs están indexadas y en el
 * sitemap, y cambiarlas devolvería 404 en todas las categorías. La URL no la
 * lee el comprador; el nombre del filtro sí. Las tres que llevan marca del
 * proveedor dentro de la propia URL sí se cambian, y son páginas de muy poco
 * tráfico.
 *
 * Antes de aplicar guarda los nombres actuales en scripts/respaldo-nombres.json.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { db } from '@/lib/server/db'

const RESPALDO = 'scripts/respaldo-nombres.json'
const aplicar = process.argv.includes('--aplicar')
const revertir = process.argv.includes('--revertir')

/** slug actual → nombre nuevo. El slug es la llave porque no cambia. */
const NOMBRES: Record<string, string> = {
  // --- Departamentos ---
  // Agro, Electro y Ferretería ya se distinguían de los del proveedor
  // (Agroindustria, Electrodomésticos, Ferretería y construcción). Estos tres
  // coincidían palabra por palabra, así que se diferencian añadiendo lo que de
  // verdad contienen, sin soltar la palabra con la que busca el comprador:
  // quitarle «hogar» a Hogar costaría la búsqueda que trae el tráfico.
  'hogar': 'Hogar y menaje',
  'maquinaria': 'Maquinaria y equipos',
  'tecnologia': 'Audio y video',

  // --- Agro ---
  'cartonplast': 'Láminas y perfiles plásticos',
  'herramientas-para-el-agro': 'Herramienta agrícola',
  'hilos-y-sogas': 'Cuerda, soga e hilo',
  'mallas-plasticas': 'Malla plástica',
  'material-de-empaque': 'Empaque y embalaje',
  'plasticos-para-el-agro-y-vinilos': 'Plástico agrícola',
  'profesionales': 'Línea profesional',
  'tanques': 'Tanques y reservorios',
  'telas': 'Telas y cubresuelos',

  // --- Electro ---
  'climatizacion': 'Ventilación y clima',
  'coccion': 'Estufas y hornos',
  'electro-menores': 'Electrodomésticos pequeños',
  'lavado-y-secado': 'Lavadoras y secadoras',
  'refrigeracion-y-congelacion': 'Neveras y congeladores',
  'repuestos-haceb': 'Repuestos y accesorios',

  // --- Ferretería ---
  'ferreteria-abrasivos': 'Discos y abrasivos',
  'adhesivos': 'Pegantes y selladores',
  'banos-y-cocinas': 'Sanitarios y grifería',
  'bombillos-led': 'Bombillería LED',
  'breakers-y-tableros': 'Tableros y protecciones',
  'cerraduras-y-herrajes': 'Cerrajería y herrajes',
  'clavos-y-puntillas': 'Clavos, puntillas y tornillería',
  'electrica-y-convertidores': 'Material eléctrico',
  'extensiones': 'Extensiones y multitomas',
  'herramientas-para-la-construccion': 'Herramienta de construcción',
  'interruptores-y-pulsadores': 'Interruptores y tomacorrientes',
  'mallas-metalicas': 'Malla metálica',
  'materiales-para-la-construccion': 'Materiales de obra',
  'ferreteria-paneles-led': 'Paneles y plafones LED',
  'ferreteria-paredes': 'Enchape de pared',
  'pinturas-y-accesorios': 'Pintura y acabados',
  'pisos': 'Pisos y enchapes',
  'placas-de-pared': 'Placas y accesorios de pared',
  'plafones': 'Plafones',
  'plomeria': 'Plomería y tubería',
  'reflectores-led': 'Reflectores y exteriores',
  'reguladores-de-luz-dimmer': 'Reguladores y dimmers',
  'ferreteria-tejas-y-techos': 'Cubiertas y tejas',
  'tomas': 'Tomacorrientes',
  'zumbadores-y-timbres': 'Timbres y señalización',
  'zunchos': 'Zunchos y amarres',

  // --- Hogar ---
  'aseo-y-limpieza': 'Aseo y limpieza',
  'canecas-papeleras-y-tanques': 'Canecas y recipientes',
  'cocina-y-mesa': 'Menaje de cocina',
  'colchones': 'Colchones y descanso',
  'loza-y-cristaleria': 'Vajilla y cristalería',
  'muebles-sillas-y-organizadores': 'Muebles y organización',
  'repuestos-oster': 'Repuestos y accesorios',

  // --- Segunda pasada: las que el primer barrido no vio ---
  // El primer barrido solo miró las que tienen productos, y varias vacías
  // seguían con la etiqueta cruda del proveedor. «Lampara acrilico» ni
  // siquiera concuerda en género.
  'lampara-acrilico': 'Lámparas acrílicas',
  'hogar-electro-menores': 'Electrodomésticos pequeños',
  'electro-cocina-y-mesa': 'Accesorios de cocina',
  'ferreteria-coccion': 'Estufas y hornos',
  'hogar-climatizacion': 'Ventilación y clima',
  'agro-herramientas-manuales': 'Herramienta de mano',
  'herramientas-manuales': 'Herramienta de mano',
  'agro-alambres-y-cables-electricos': 'Alambre y cable',
  'alambres-y-cables-electricos': 'Alambre y cable eléctrico',
  'agro-canecas-papeleras-y-tanques': 'Canecas y recipientes',
  'ferreteria-canecas-papeleras-y-tanques': 'Canecas y recipientes',

  // --- Nivel 3: marcas del proveedor y nombres mal formados por la importación ---
  // «Repuestos imusa» y «Repuestos oster» nombran la marca; el resto venía con
  // la tilde comida, doble espacio o la sigla pegada como la escribió el
  // proveedor en su etiqueta.
  'repuestos-imusa': 'Repuestos de menaje',
  'cocina-y-mesa-repuestos-oster': 'Repuestos de electrodomésticos',
  'neveras-n-frost': 'Neveras No Frost',
  'laminas-zinc-pvc': 'Láminas de zinc y PVC',
  'accesorios-colchones': 'Accesorios para colchones',
  'estuches-plato-de-te': 'Estuches y platos de té',

  // --- Tecnología ---
  'amplificadores': 'Amplificación',
  'audio': 'Audio y sonido',
  'televisores': 'Televisores y pantallas',
}

/**
 * Las que llevan marca del proveedor dentro de la URL. Aquí sí vale cambiarla:
 * el slug es visible y son páginas con poquísimo tráfico, así que el costo en
 * posicionamiento es menor que tener «repuestos-haceb» en el dominio de KOVEX.
 */
const SLUGS: Record<string, string> = {
  'repuestos-imusa': 'repuestos-menaje',
  'cocina-y-mesa-repuestos-oster': 'repuestos-electrodomesticos',
  'repuestos-haceb': 'repuestos-electro',
  'repuestos-oster': 'repuestos-hogar',
  'cartonplast': 'laminas-plasticas',
}

interface Fila {
  id: number
  name: string
  slug: string
  depto: string | null
}

async function main() {
  const sql = db()

  if (revertir) {
    const previo = JSON.parse(readFileSync(RESPALDO, 'utf8')) as { id: number; name: string; slug: string }[]
    for (const p of previo) {
      await sql`update public.categories set name = ${p.name}, slug = ${p.slug} where id = ${p.id}`
    }
    console.log(`${previo.length} categorías vueltas a su nombre anterior.`)
    await sql.end()
    return
  }

  const filas = await sql<Fila[]>`
    select c.id, c.name, c.slug, d.name as depto
    from public.categories c
    left join public.categories d on d.id = c.parent_id
    where c.slug = any(${[...new Set([...Object.keys(NOMBRES), ...Object.keys(SLUGS)])]})
    order by d.name nulls first, c.name
  `

  const respaldo: { id: number; name: string; slug: string }[] = []
  let cambios = 0
  for (const f of filas) {
    const nombre = NOMBRES[f.slug] ?? f.name
    const slug = SLUGS[f.slug] ?? f.slug
    if (nombre === f.name && slug === f.slug) continue
    cambios++
    const marcaSlug = slug !== f.slug ? `  ·  URL: ${f.slug} → ${slug}` : ''
    console.log(`${(f.depto ?? '—').padEnd(11)} ${f.name.padEnd(34)} → ${nombre}${marcaSlug}`)
    respaldo.push({ id: f.id, name: f.name, slug: f.slug })
    if (aplicar) {
      await sql`update public.categories set name = ${nombre}, slug = ${slug} where id = ${f.id}`
    }
  }

  const sinTocar = Object.keys(NOMBRES).filter((s) => !filas.some((f) => f.slug === s))
  if (sinTocar.length) console.log(`\n(no existen en la base: ${sinTocar.join(', ')})`)

  console.log(`\n${cambios} categorías ${aplicar ? 'renombradas' : 'por renombrar'}`)
  if (aplicar) {
    // Se acumula en vez de sobrescribir: si no, una segunda corrida borra el
    // respaldo de la primera y el --revertir ya no puede deshacerlo todo.
    const previo: { id: number; name: string; slug: string }[] = existsSync(RESPALDO)
      ? JSON.parse(readFileSync(RESPALDO, 'utf8'))
      : []
    const porId = new Map(previo.map((p) => [p.id, p]))
    for (const r of respaldo) if (!porId.has(r.id)) porId.set(r.id, r)
    writeFileSync(RESPALDO, JSON.stringify([...porId.values()], null, 2))
    console.log(`respaldo en ${RESPALDO} · para deshacer: pnpm categorias:renombrar --revertir`)
  } else {
    console.log('Plan únicamente. Añade --aplicar para ejecutarlo.')
  }
  await sql.end()
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error)
  await db().end()
  process.exit(1)
})

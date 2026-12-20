/**
 * Crea la línea de desechables en el catálogo: el departamento, sus ocho
 * categorías y los 116 productos del inventario que mandó el cliente.
 *
 *   pnpm catalog:desechables                 muestra el plan, no escribe nada
 *   pnpm catalog:desechables --aplicar       lo ejecuta
 *   pnpm catalog:desechables --aplicar --ocultos   los crea desactivados
 *
 * Se puede volver a correr: los productos se buscan por referencia (el código
 * del inventario del cliente) y los que ya existen se actualizan en vez de
 * duplicarse. El stock se ajusta con un movimiento de inventario, no a mano,
 * para que el kardex cuadre.
 *
 * Dos fuentes, a propósito separadas:
 *   · scripts/datos/inventario-desechables-2026.csv  — el archivo del cliente:
 *     costo, precio, mayoreo e inventario. Se reemplaza cuando él lo actualice.
 *   · scripts/datos/desechables.ts  — nombre, categoría, unidad y descripción.
 *     Es nuestro trabajo editorial y no se pierde al reimportar precios.
 */
import { readFileSync } from 'node:fs'
import { CATEGORIAS, DEPARTAMENTO, DESECHABLES, type FichaDesechable } from './datos/desechables'
import { parseCsv } from '@/lib/csv'
import { saveProduct, type ProductInput } from '@/lib/server/admin-products'
import { db } from '@/lib/server/db'
import { adjustStock } from '@/lib/server/inventory'
import { loadSettings } from '@/lib/server/settings'

const args = process.argv.slice(2)
const aplicar = args.includes('--aplicar')
const ocultos = args.includes('--ocultos')
const ACTOR = 'importación desechables'
const CSV = 'scripts/datos/inventario-desechables-2026.csv'

interface FilaInventario {
  codigo: string
  costo: number
  precio: number
  mayoreo: number
  inventario: number
  minimo: number
  departamentoPos: string
}

/** Lee el archivo del cliente. Las columnas vienen del export de su POS. */
function leerInventario(): Map<string, FilaInventario> {
  const { headers, rows } = parseCsv(readFileSync(CSV, 'utf8'))
  const col = (nombre: string) => {
    const i = headers.indexOf(nombre)
    if (i < 0) throw new Error(`Al CSV le falta la columna "${nombre}".`)
    return i
  }
  const [c, co, p, m, inv, min, dep] = [
    col('codigo'),
    col('costo'),
    col('precio'),
    col('mayoreo'),
    col('inventario'),
    col('minimo'),
    col('departamento'),
  ]
  const mapa = new Map<string, FilaInventario>()
  for (const { celdas } of rows) {
    const codigo = celdas[c]?.trim()
    if (!codigo) continue
    mapa.set(codigo, {
      codigo,
      costo: Number(celdas[co]) || 0,
      precio: Number(celdas[p]) || 0,
      mayoreo: Number(celdas[m]) || 0,
      inventario: Number(celdas[inv]) || 0,
      minimo: Number(celdas[min]) || 0,
      departamentoPos: celdas[dep] ?? '',
    })
  }
  return mapa
}

/** Cruza las dos fuentes y se planta si no cuadran: media importación es peor que ninguna. */
function cruzar(inventario: Map<string, FilaInventario>) {
  const porCategoria = new Set(CATEGORIAS.map((c) => c.slug))
  const problemas: string[] = []
  const pares: { ficha: FichaDesechable; fila: FilaInventario }[] = []
  const vistos = new Set<string>()

  for (const ficha of DESECHABLES) {
    if (vistos.has(ficha.codigo)) problemas.push(`Código repetido en desechables.ts: ${ficha.codigo}`)
    vistos.add(ficha.codigo)
    if (!porCategoria.has(ficha.categoria)) {
      problemas.push(`${ficha.codigo}: la categoría "${ficha.categoria}" no está en CATEGORIAS.`)
    }
    const fila = inventario.get(ficha.codigo)
    if (!fila) problemas.push(`${ficha.codigo}: no está en el CSV del cliente.`)
    else pares.push({ ficha, fila })
  }
  for (const codigo of inventario.keys()) {
    if (!vistos.has(codigo)) problemas.push(`${codigo}: está en el CSV pero no tiene ficha en desechables.ts.`)
  }
  return { pares, problemas }
}

/** Crea el departamento y sus categorías. Devuelve slug de categoría → id. */
async function crearCategorias(): Promise<Map<string, number>> {
  const sql = db()
  const [dep] = await sql<{ id: number }[]>`
    insert into public.categories (slug, name, description, sort_order)
    values (${DEPARTAMENTO.slug}, ${DEPARTAMENTO.nombre}, ${DEPARTAMENTO.descripcion},
            (select coalesce(max(sort_order), 0) + 1 from public.categories where parent_id is null))
    on conflict (slug) do update set name = excluded.name, description = excluded.description
    returning id
  `
  const ids = new Map<string, number>()
  for (const [i, cat] of CATEGORIAS.entries()) {
    // Misma regla que el importador del proveedor: el slug simple, y si ya
    // está tomado en otra rama, prefijado con el departamento.
    const [yaEsta] = await sql<{ id: number; slug: string }[]>`
      select id, slug from public.categories where parent_id = ${dep.id} and lower(name) = lower(${cat.nombre})
    `
    if (yaEsta) {
      await sql`update public.categories set description = ${cat.descripcion}, sort_order = ${i + 1} where id = ${yaEsta.id}`
      ids.set(cat.slug, yaEsta.id)
      continue
    }
    let slug = cat.slug
    for (let n = 1; (await sql`select 1 from public.categories where slug = ${slug}`).length > 0; n++) {
      slug = n === 1 ? `${DEPARTAMENTO.slug}-${cat.slug}` : `${DEPARTAMENTO.slug}-${cat.slug}-${n}`
    }
    const [creada] = await sql<{ id: number }[]>`
      insert into public.categories (parent_id, slug, name, description, sort_order)
      values (${dep.id}, ${slug}, ${cat.nombre}, ${cat.descripcion}, ${i + 1})
      returning id
    `
    ids.set(cat.slug, creada.id)
  }
  return ids
}

function entrada(ficha: FichaDesechable, fila: FilaInventario, categoryId: number): ProductInput {
  return {
    name: ficha.nombre,
    sku: ficha.codigo,
    brand: ficha.marca,
    categoryId,
    unit: ficha.unidad,
    description: ficha.descripcion,
    images: [],
    specs: [],
    // Precio fijo, no margen: el cliente ya tiene definido su precio de venta
    // y recalcularlo desde el costo se lo cambiaría.
    pricingMode: 'fixed',
    costPrice: fila.costo || null,
    markupPercent: null,
    fixedPrice: fila.precio,
    compareAtPrice: null,
    // Sin escala propia: el precio de mayoreo del archivo no dice desde cuántas
    // unidades aplica, y una cantidad inventada saldría publicada como oferta.
    volumeTiers: null,
    taxRate: 19,
    trackInventory: true,
    lowStockThreshold: fila.minimo > 0 ? fila.minimo : null,
    minOrderQuantity: 1,
    isActive: !ocultos,
    isFeatured: false,
  }
}

async function main() {
  const inventario = leerInventario()
  const { pares, problemas } = cruzar(inventario)
  if (problemas.length) {
    console.error(`El cruce de las dos fuentes no cuadra (${problemas.length}):`)
    for (const p of problemas) console.error('  ·', p)
    process.exitCode = 1
    return
  }

  const sql = db()
  const [{ count: yaHay }] = await sql<{ count: number }[]>`select count(*)::int as count from public.products`
  const existentes = new Map(
    (
      await sql<{ id: number; sku: string }[]>`
        select id, sku from public.products where sku = any(${pares.map((p) => p.ficha.codigo)})
      `
    ).map((r) => [r.sku, r.id]),
  )
  const nuevos = pares.length - existentes.size
  const settings = await loadSettings()

  console.log(`Desechables · ${pares.length} fichas · ${nuevos} por crear · ${existentes.size} ya existen`)
  console.log(`Catálogo: ${yaHay} productos · límite del plan ${settings.productLimit}`)
  const porCategoria = new Map<string, number>()
  for (const { ficha } of pares) porCategoria.set(ficha.categoria, (porCategoria.get(ficha.categoria) ?? 0) + 1)
  for (const cat of CATEGORIAS) console.log(`   ${String(porCategoria.get(cat.slug) ?? 0).padStart(3)}  ${cat.nombre}`)

  const sinMayoreo = pares.filter((p) => p.fila.mayoreo > 0).length
  const bajoCosto = pares.filter((p) => p.fila.costo > 0 && p.fila.precio <= p.fila.costo)
  console.log(`\n${sinMayoreo} con precio de mayoreo en el archivo (sin cantidad mínima: no se cargan como escala)`)
  if (bajoCosto.length) {
    console.log(`${bajoCosto.length} con precio de venta igual o menor al costo:`)
    for (const { ficha, fila } of bajoCosto) {
      console.log(`   · ${ficha.nombre} — costo ${fila.costo} / venta ${fila.precio}`)
    }
  }

  if (!aplicar) {
    console.log('\n(ensayo: no se escribió nada. Agrega --aplicar para ejecutarlo)')
    await sql.end()
    return
  }

  if (yaHay + nuevos > settings.productLimit) {
    const nuevoLimite = yaHay + nuevos
    await sql`update public.store_settings set product_limit = ${nuevoLimite}`
    console.log(`\nLímite del plan subido de ${settings.productLimit} a ${nuevoLimite} para que quepan.`)
  }

  console.log('\nCreando categorías…')
  const categorias = await crearCategorias()

  let creados = 0
  let actualizados = 0
  for (const { ficha, fila } of pares) {
    const id = existentes.get(ficha.codigo) ?? null
    const categoryId = categorias.get(ficha.categoria)
    if (!categoryId) throw new Error(`Sin id para la categoría ${ficha.categoria}`)
    const productId = await saveProduct(id, entrada(ficha, fila, categoryId), {
      initialStock: id ? undefined : fila.inventario,
      actor: ACTOR,
    })
    // En una reimportación el stock se cuadra con un movimiento, no se pisa el
    // campo: así el kardex explica de dónde salió cada unidad.
    if (id) {
      await adjustStock({
        productId,
        mode: 'set',
        quantity: fila.inventario,
        note: 'Conteo del archivo de inventario del cliente',
        actor: ACTOR,
      })
      actualizados++
    } else {
      creados++
    }
    if ((creados + actualizados) % 25 === 0) console.log(`   ${creados + actualizados}/${pares.length}`)
  }

  console.log(`\nListo: ${creados} creados · ${actualizados} actualizados`)
  console.log('Sin fotos todavía: se cargan aparte con catalog:desechables-fotos.')
  await sql.end()
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
  await db().end()
})

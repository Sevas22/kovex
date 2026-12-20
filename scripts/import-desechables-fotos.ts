/**
 * Pone foto a los productos de la línea de desechables.
 *
 *   pnpm catalog:desechables-fotos --carpeta "C:\\ruta\\fotos"    desde archivos
 *   pnpm catalog:desechables-fotos --lista scripts/datos/fotos.csv  desde URLs
 *   pnpm catalog:desechables-fotos --faltantes                     solo lista quién no tiene
 *
 * Añade --aplicar para que escriba; sin esa bandera solo muestra el plan.
 * Por defecto solo llena huecos: al producto que ya tiene foto no se le toca,
 * porque cada pasada crea una subida nueva y deja huérfana la anterior. Con
 * --rehacer sí la reemplaza, que es lo que se quiere al corregir una mala.
 *
 * Dos formas de darle las fotos, porque hay dos maneras realistas de
 * conseguirlas:
 *
 * · `--carpeta`: una carpeta donde cada archivo se llama como la referencia
 *   del producto. Es el camino para las fotos que tome el cliente de su propia
 *   bodega, que además son las únicas que de verdad le pertenecen. El nombre se
 *   compara sin tildes, sin mayúsculas y sin signos, así que «BOLSA KRAFT 1-2.jpg»
 *   encuentra la referencia «BOLSA KRAFT 1/2».
 *
 * · `--lista`: un CSV de dos columnas, `sku;url`, con la dirección de cada foto.
 *   Sirve para las fotos oficiales de las marcas que el cliente revende
 *   (Darnel, Rendipel, Elite, Tami, Vacan…). Usa la foto del fabricante del
 *   producto que de verdad vendes: una foto tomada de la publicación de otro
 *   vendedor es suya, no tuya, y en una tienda que factura eso se reclama.
 *
 * En los dos casos la foto se guarda en la tienda (tabla uploads, igual que una
 * subida desde el panel) y nunca se deja enlazada al sitio de origen: si mañana
 * cambian su CDN, la foto de KOVEX sigue estando.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
import { DESECHABLES } from './datos/desechables'
import { parseCsv } from '@/lib/csv'
import { db } from '@/lib/server/db'
import { normalizeText } from '@/lib/text'
import { saveUpload, UploadError } from '@/lib/server/uploads'

const args = process.argv.slice(2)
const aplicar = args.includes('--aplicar')
const soloFaltantes = args.includes('--faltantes')
const rehacer = args.includes('--rehacer')
const valor = (nombre: string) => {
  const i = args.indexOf(`--${nombre}`)
  return i >= 0 ? args[i + 1] : undefined
}

const TIPOS: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
}

const UA = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36',
}

/** Clave de comparación: sin tildes, sin mayúsculas y sin signos de puntuación. */
const clave = (s: string) => normalizeText(s).replace(/[^a-z0-9]+/g, '')

/**
 * Empareja un texto —nombre de archivo o celda— con una referencia.
 *
 * Primero exacto y después por clave suelta, no al revés: el inventario del
 * cliente trae «MOLDE ALUMINIO X 20» y «MOLDE ALUMINIO X20», dos productos
 * distintos que caen en la misma clave. Buscando primero el exacto cada uno
 * encuentra el suyo, y una clave ambigua que no llegó exacta se descarta en
 * vez de adivinar: es mejor quedarse sin foto que ponerle la del vecino.
 */
function emparejador(skus: string[]) {
  const exactos = new Map(skus.map((s) => [s.trim().toUpperCase(), s]))
  const sueltos = new Map<string, string[]>()
  for (const s of skus) sueltos.set(clave(s), [...(sueltos.get(clave(s)) ?? []), s])
  return (texto: string) => {
    const directo = exactos.get(texto.trim().toUpperCase())
    if (directo) return directo
    const candidatos = sueltos.get(clave(texto)) ?? []
    return candidatos.length === 1 ? candidatos[0] : undefined
  }
}

interface Origen {
  sku: string
  /** De dónde sale la foto: ruta de archivo o URL. */
  fuente: string
  leer: () => Promise<{ buffer: Buffer; tipo: string; nombre: string }>
}

function desdeCarpeta(carpeta: string, skus: string[]): { origenes: Origen[]; huerfanos: string[] } {
  const buscar = emparejador(skus)
  const origenes: Origen[] = []
  const huerfanos: string[] = []
  for (const archivo of readdirSync(carpeta)) {
    const ext = extname(archivo).toLowerCase()
    const tipo = TIPOS[ext]
    if (!tipo) continue
    const sku = buscar(basename(archivo, ext))
    if (!sku) {
      huerfanos.push(archivo)
      continue
    }
    const ruta = join(carpeta, archivo)
    origenes.push({
      sku,
      fuente: archivo,
      leer: async () => ({ buffer: readFileSync(ruta), tipo, nombre: archivo }),
    })
  }
  return { origenes, huerfanos }
}

/** Baja la primera dirección que responda con una imagen de verdad. */
async function descargar(sku: string, urls: string[]) {
  const fallos: string[] = []
  for (const url of urls) {
    try {
      const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30_000) })
      if (!res.ok) throw new Error(`respondió ${res.status}`)
      const tipo = (res.headers.get('content-type') ?? '').split(';')[0].trim()
      if (!Object.values(TIPOS).includes(tipo)) throw new Error(`devolvió ${tipo || 'algo que no es imagen'}`)
      const buffer = Buffer.from(await res.arrayBuffer())
      if (buffer.length < 2048) throw new Error('la imagen pesa menos de 2 KB; no es una foto de producto')
      return { buffer, tipo, nombre: `${sku}${extname(new URL(url).pathname) || '.jpg'}` }
    } catch (error) {
      fallos.push(error instanceof Error ? error.message : String(error))
    }
  }
  throw new Error(fallos.join(' / '))
}

function desdeLista(ruta: string, skus: string[]): { origenes: Origen[]; huerfanos: string[] } {
  const buscar = emparejador(skus)
  const { rows } = parseCsv(readFileSync(ruta, 'utf8'))
  const origenes: Origen[] = []
  const huerfanos: string[] = []
  for (const { celdas } of rows) {
    const [skuCrudo, url, respaldo] = celdas
    if (!skuCrudo?.trim() || !url?.trim()) continue
    const sku = buscar(skuCrudo)
    if (!sku) {
      huerfanos.push(skuCrudo)
      continue
    }
    origenes.push({
      sku,
      fuente: url,
      // Tercera columna opcional: una segunda dirección para la misma foto. La
      // primera suele ser la del sitio original, de mejor resolución pero que
      // a veces bloquea o ya la movió; la de respaldo es la que sí responde.
      leer: () => descargar(sku, [url, respaldo].filter((u): u is string => Boolean(u?.trim()))),
    })
  }
  return { origenes, huerfanos }
}

async function main() {
  const sql = db()
  const skus = DESECHABLES.map((d) => d.codigo)
  const productos = await sql<{ id: number; sku: string; name: string; fotos: number }[]>`
    select id, sku, name, cardinality(images) as fotos
    from public.products where sku = any(${skus}) order by name
  `
  if (productos.length === 0) {
    console.error('No hay productos de desechables en el catálogo. Corre antes pnpm catalog:desechables --aplicar.')
    process.exitCode = 1
    await sql.end()
    return
  }
  const sinFoto = productos.filter((p) => p.fotos === 0)
  console.log(`Desechables: ${productos.length} productos · ${sinFoto.length} sin foto`)

  if (soloFaltantes) {
    for (const p of sinFoto) console.log(`   ${p.sku.padEnd(24)} ${p.name}`)
    await sql.end()
    return
  }

  const carpeta = valor('carpeta')
  const lista = valor('lista')
  if (!carpeta && !lista) {
    console.log('\nIndica de dónde salen las fotos: --carpeta <ruta> o --lista <archivo.csv>.')
    console.log('Con --faltantes te digo a cuáles les falta.')
    await sql.end()
    return
  }

  const todos = carpeta ? desdeCarpeta(carpeta, skus) : desdeLista(lista!, skus)
  const { huerfanos } = todos
  const yaTienen = new Set(productos.filter((p) => p.fotos > 0).map((p) => p.sku))
  const origenes = rehacer ? todos.origenes : todos.origenes.filter((o) => !yaTienen.has(o.sku))
  const omitidas = todos.origenes.length - origenes.length
  if (huerfanos.length) {
    console.log(`\n${huerfanos.length} sin producto que les corresponda (se ignoran):`)
    for (const h of huerfanos.slice(0, 15)) console.log('   ·', h)
    if (huerfanos.length > 15) console.log(`   … y ${huerfanos.length - 15} más`)
  }
  console.log(`\n${origenes.length} fotos emparejadas con un producto.`)
  if (omitidas) console.log(`${omitidas} se saltan porque el producto ya tiene foto (--rehacer para reemplazarla).`)
  if (origenes.length === 0) {
    await sql.end()
    return
  }
  if (!aplicar) {
    for (const o of origenes.slice(0, 10)) console.log(`   ${o.sku.padEnd(24)} ← ${o.fuente}`)
    if (origenes.length > 10) console.log(`   … y ${origenes.length - 10} más`)
    console.log('\n(ensayo: no se escribió nada. Agrega --aplicar para ejecutarlo)')
    await sql.end()
    return
  }

  const porSku = new Map(productos.map((p) => [p.sku, p]))
  let guardadas = 0
  const fallos: string[] = []
  for (const origen of origenes) {
    const producto = porSku.get(origen.sku)
    if (!producto) continue
    try {
      const { buffer, tipo, nombre } = await origen.leer()
      const subida = await saveUpload(new File([new Uint8Array(buffer)], nombre, { type: tipo }))
      await sql`update public.products set images = ${[subida.url]} where id = ${producto.id}`
      guardadas++
      if (guardadas % 20 === 0) console.log(`   ${guardadas}/${origenes.length}`)
    } catch (error) {
      const motivo = error instanceof UploadError || error instanceof Error ? error.message : String(error)
      fallos.push(`${origen.sku}: ${motivo}`)
    }
  }

  console.log(`\nListo: ${guardadas} fotos guardadas · ${fallos.length} fallaron`)
  for (const f of fallos) console.log('   ·', f)
  const [resumen] = await sql<{ con: number; sin: number }[]>`
    select count(*) filter (where cardinality(images) > 0)::int as con,
           count(*) filter (where cardinality(images) = 0)::int as sin
    from public.products where sku = any(${skus})
  `
  console.log(`Desechables: ${resumen.con} con foto · ${resumen.sin} sin foto`)
  await sql.end()
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
  await db().end()
})

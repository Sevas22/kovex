import 'server-only'
import { cache } from 'react'
import { getCategoryIndex, toLinks } from './categories'
import { attachPriceTiers, type PricingColumns } from './product-pricing'
import { db } from './db'
import { normalizeText, sinPrefijoRef } from '@/lib/text'
import type { Category, CategoryLink, Department, ProductDetail, ProductSpec, ProductSummary } from '@/lib/types'

export type CatalogSort = 'relevancia' | 'precio-asc' | 'precio-desc' | 'nombre' | 'recientes'
export type PriceFilter = 'con-precio' | 'a-cotizar'

export interface CatalogQuery {
  q?: string
  category?: string
  brands?: string[]
  inStock?: boolean
  price?: PriceFilter
  sort?: CatalogSort
  page?: number
}

export interface CatalogResult {
  items: ProductSummary[]
  total: number
  page: number
  pageCount: number
  pageSize: number
  brands: { name: string; count: number }[]
  category: { current: Category; path: CategoryLink[]; children: Category[] } | null
}

export const PAGE_SIZE = 24

/** Columnas de ProductSummary más las privadas que necesita el cálculo de escalas
 * (las descarta attachPriceTiers). Exige el alias p (products) y s (store_settings). */
function summaryColumns() {
  const sql = db()
  return sql`
    p.id, p.slug, p.name, p.brand, p.sku, p.images[1] as image, p.unit,
    -- show_price apagado = se comporta como «a cotizar» en toda la tienda
    case when p.show_price then p.price end as price, p.compare_at_price,
    p.cost_price, p.volume_tiers, p.category_id,
    case when p.track_inventory then p.stock - p.reserved end as available,
    coalesce(p.low_stock_threshold, s.low_stock_threshold) as low_stock_threshold,
    p.min_order_quantity,
    p.is_featured
  `
}

export async function listProducts(query: CatalogQuery): Promise<CatalogResult> {
  const sql = db()
  const index = await getCategoryIndex()
  const page = Math.max(1, Math.floor(query.page ?? 1))
  const current = query.category ? index.bySlug.get(query.category) : undefined

  const base = [sql`p.is_active`]
  if (current) base.push(sql`p.category_id = any(${index.subtreeIds(current.id)})`)
  const words = normalizeText(sinPrefijoRef(query.q ?? '')).split(' ').filter(Boolean).slice(0, 6)
  for (const w of words) base.push(sql`p.search_text like ${`%${w}%`}`)
  if (query.inStock) base.push(sql`(not p.track_inventory or p.stock - p.reserved > 0)`)
  if (query.price === 'con-precio') base.push(sql`p.price is not null`)
  if (query.price === 'a-cotizar') base.push(sql`p.price is null`)

  const withBrands = query.brands?.length ? [...base, sql`p.brand = any(${query.brands})`] : base
  const where = (conds: typeof base) => conds.reduce((acc, c) => sql`${acc} and ${c}`)

  const order = {
    relevancia: words.length
      ? sql`extensions.similarity(p.search_text, ${words.join(' ')}) desc, p.is_featured desc, p.name`
      : sql`p.is_featured desc, p.created_at desc`,
    'precio-asc': sql`p.price asc nulls last, p.name`,
    'precio-desc': sql`p.price desc nulls last, p.name`,
    nombre: sql`p.name`,
    recientes: sql`p.created_at desc`,
  }[query.sort ?? 'relevancia']

  const [rows, brands] = await Promise.all([
    sql<(ProductSummary & PricingColumns & { totalCount: number })[]>`
      select ${summaryColumns()}, count(*) over ()::int as total_count
      from public.products p cross join public.store_settings s
      where ${where(withBrands)}
      order by ${order}
      limit ${PAGE_SIZE} offset ${(page - 1) * PAGE_SIZE}
    `,
    // Marcas sin aplicar el filtro de marca, para poder elegir varias.
    // En orden alfabético: con 49 marcas se busca una concreta, no se explora.
    sql<{ name: string; count: number }[]>`
      select p.brand as name, count(*)::int as count
      from public.products p
      where ${where(base)} and p.brand is not null
      group by p.brand
      order by p.brand
    `,
  ])

  const total = rows[0]?.totalCount ?? 0
  return {
    items: await attachPriceTiers(rows.map(({ totalCount: _, ...item }) => item)),
    total,
    page,
    pageSize: PAGE_SIZE,
    pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    brands,
    category: current
      ? {
          current,
          path: toLinks(index.pathOf(current.id)),
          children: index.childrenOf(current.id).filter((c) => c.isActive),
        }
      : null,
  }
}

/** Departamentos del menú con cantidad de productos e imagen representativa. */
export const getDepartments = cache(async (): Promise<Department[]> => {
  return db()<Department[]>`
    with recursive tree as (
      select id, id as root from public.categories where parent_id is null
      union all
      select c.id, t.root from public.categories c join tree t on c.parent_id = t.id
    )
    select d.id, d.slug, d.name, d.icon, d.description,
           count(p.id)::int as product_count,
           (array_agg(p.images[1] order by p.is_featured desc, p.created_at desc)
              filter (where p.images[1] is not null))[1] as image
    from public.categories d
    left join tree t on t.root = d.id
    left join public.products p on p.category_id = t.id and p.is_active
    where d.parent_id is null and d.is_active
    group by d.id
    order by d.name
  `
})

export async function getFeaturedProducts(limit = 8): Promise<ProductSummary[]> {
  const rows = await db()<(ProductSummary & PricingColumns)[]>`
    select ${summaryColumns()}
    from public.products p cross join public.store_settings s
    where p.is_active
    order by p.is_featured desc, p.created_at desc
    limit ${limit}
  `
  return attachPriceTiers(rows)
}

/**
 * Mercancía para el montaje de la banda de abastecimiento.
 *
 * No sirve `getFeaturedProducts`: los destacados mezclan mecedoras y vajilla, y
 * el montaje tiene que leerse como abastecimiento —electrodomésticos, equipo y
 * herramienta—, que es el concepto que mandó el cliente. Se exige foto propia
 * porque una celda con el monograma de respaldo rompe el montaje.
 */
export async function getShowcaseProducts(limit = 6): Promise<ProductSummary[]> {
  const rows = await db()<(ProductSummary & PricingColumns)[]>`
    with recursive tree as (
      select id, id as root from public.categories where slug in ('electro', 'maquinaria', 'ferreteria')
      union all
      select c.id, t.root from public.categories c join tree t on c.parent_id = t.id
    )
    , elegidos as (
      select p.id,
             row_number() over (partition by t.root order by p.is_featured desc, p.created_at desc) as pos
      from public.products p
      join tree t on t.id = p.category_id
      where p.is_active and p.images[1] is not null
    )
    select ${summaryColumns()}
    from public.products p
    join elegidos e on e.id = p.id and e.pos <= 2
    cross join public.store_settings s
    order by e.pos, p.id
    limit ${limit}
  `
  return attachPriceTiers(rows)
}


/** Lo mínimo para una miniatura enlazada: ni precio ni inventario hacen falta. */
export interface ProductThumb {
  slug: string
  name: string
  image: string
}

/**
 * Unos pocos productos de cada departamento, para el carrusel del home.
 *
 * Son fotos reales de la línea y no un montaje: la idea es que quien mira
 * «Agro» vea lo que de verdad va a encontrar ahí. Entran solo los que tienen
 * foto —una miniatura con el monograma de relleno no muestra nada— y primero
 * las que están guardadas en la tienda: las que siguen enlazadas al CDN del
 * proveedor caducan cuando él rota sus direcciones, y de las 21 del carrusel
 * ya había una en 404. Dentro de eso manda lo destacado, que es lo que el
 * cliente quiere enseñar.
 */
export const getDepartmentProducts = cache(async (porLinea = 3): Promise<Record<string, ProductThumb[]>> => {
  const filas = await db()<{ root: string; slug: string; name: string; image: string }[]>`
    with recursive tree as (
      select id, id as root from public.categories where parent_id is null and is_active
      union all
      select c.id, t.root from public.categories c join tree t on c.parent_id = t.id
    )
    , elegidos as (
      select p.id, t.root,
             row_number() over (
               partition by t.root
               order by (p.images[1] like '/imagenes/%') desc, p.is_featured desc, p.created_at desc
             ) as pos
      from public.products p
      join tree t on t.id = p.category_id
      where p.is_active and p.images[1] is not null
    )
    select d.slug as root, p.slug, p.name, p.images[1] as image
    from elegidos e
    join public.products p on p.id = e.id
    join public.categories d on d.id = e.root
    where e.pos <= ${porLinea}
    order by d.slug, e.pos
  `
  const porSlug: Record<string, ProductThumb[]> = {}
  for (const f of filas) (porSlug[f.root] ??= []).push({ slug: f.slug, name: f.name, image: f.image })
  return porSlug
})

export interface CatalogFigures {
  products: number
  departments: number
  brands: number
}

/** Cifras del catálogo para la presentación de la empresa (se calculan, no se escriben a mano). */
export const getCatalogFigures = cache(async (): Promise<CatalogFigures> => {
  const [row] = await db()<CatalogFigures[]>`
    select
      (select count(*)::int from public.products where is_active) as products,
      (select count(*)::int from public.categories where parent_id is null and is_active) as departments,
      (select count(distinct brand)::int from public.products where is_active and brand is not null) as brands
  `
  return row
})

export async function getBrands(limit = 12): Promise<{ name: string; count: number }[]> {
  return db()<{ name: string; count: number }[]>`
    select brand as name, count(*)::int as count
    from public.products
    where is_active and brand is not null
    group by brand
    order by count(*) desc, brand
    limit ${limit}
  `
}

interface ProductRow extends ProductSummary, PricingColumns {
  description: string | null
  specs: ProductSpec[]
  images: string[]
  taxRate: number
}

export const getProductBySlug = cache(async (slug: string): Promise<ProductDetail | null> => {
  const [row] = await db()<ProductRow[]>`
    select ${summaryColumns()}, p.description, p.specs, p.images, p.tax_rate
    from public.products p cross join public.store_settings s
    where p.slug = ${slug} and p.is_active
  `
  if (!row) return null
  const index = await getCategoryIndex()
  const [product] = await attachPriceTiers([row])
  return { ...product, breadcrumbs: toLinks(index.pathOf(row.categoryId)) }
})

/** Otros productos de la misma categoría (o del departamento si hay pocos). */
export async function getRelatedProducts(slug: string, limit = 4): Promise<ProductSummary[]> {
  const sql = db()
  const [row] = await sql<{ id: number; categoryId: number | null }[]>`
    select id, category_id from public.products where slug = ${slug}
  `
  if (!row?.categoryId) return []
  const index = await getCategoryIndex()
  const path = index.pathOf(row.categoryId)
  const scope = path.length > 1 ? path[path.length - 2] : path[0]
  const rows = await sql<(ProductSummary & PricingColumns)[]>`
    select ${summaryColumns()}
    from public.products p cross join public.store_settings s
    where p.is_active and p.id <> ${row.id} and p.category_id = any(${index.subtreeIds(scope.id)})
    order by (p.category_id = ${row.categoryId}) desc, p.is_featured desc, p.created_at desc
    limit ${limit}
  `
  return attachPriceTiers(rows)
}

/** Datos frescos (precio y disponibilidad) de los productos del carrito. */
export async function lookupProducts(ids: number[]): Promise<ProductSummary[]> {
  if (ids.length === 0) return []
  const rows = await db()<(ProductSummary & PricingColumns)[]>`
    select ${summaryColumns()}
    from public.products p cross join public.store_settings s
    where p.is_active and p.id = any(${ids})
  `
  return attachPriceTiers(rows)
}

const DIACRITICS = /[̀-ͯ]/g

/** Minúsculas, sin tildes ni signos: base para búsquedas. */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(DIACRITICS, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ]+/g, ' ')
    .trim()
}

/** Con lo que KOVEX antecede sus referencias de cara al cliente. */
export const PREFIJO_REF = 'KVX'

/**
 * La referencia como la ve el cliente: KVX pegado al código del producto.
 *
 * Es presentación, no dato. En la base el sku se queda tal como llega del
 * proveedor o del inventario del cliente, porque es la llave con la que se
 * cruzan las importaciones: si se le escribiera el prefijo encima, la
 * siguiente sincronización no reconocería sus propios productos y los
 * volvería a crear todos.
 */
export function referenciaPublica(sku: string): string {
  const limpio = sku.trim()
  return limpio.toUpperCase().startsWith(PREFIJO_REF) ? limpio : `${PREFIJO_REF}${limpio}`
}

/**
 * Quita el prefijo de lo que escriba quien busca, para que «KVX185HL1100-S»
 * encuentre el producto cuyo sku es «185HL1100-S». El cliente copia la
 * referencia como la ve en la ficha, y la que ve lleva el prefijo.
 */
export function sinPrefijoRef(value: string): string {
  return value.replace(/\bKVX[-\s]?/gi, '')
}

export function slugify(value: string, maxLength = 80): string {
  return value
    .normalize('NFD')
    .replace(DIACRITICS, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
    .replace(/-+$/g, '')
}

const LOWERCASE_WORDS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'o', 'para', 'con', 'en', 'x'])

/** "COMPAÑIA DE EMPAQUES" → "Compañia de Empaques". Respeta siglas cortas con números (3M). */
export function titleCase(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word, index) => {
      if (index > 0 && LOWERCASE_WORDS.has(word)) return word
      if (/\d/.test(word) && word.length <= 3) return word.toUpperCase()
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(' ')
}

/** Solo dígitos, con indicativo 57 si es un celular colombiano de 10 dígitos. */
export function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, '')
  if (digits.length === 10 && digits.startsWith('3')) return `57${digits}`
  return digits
}

/** 573001234567 → +57 300 123 4567 */
export function formatPhone(digits: string): string {
  const m = /^57(\d{3})(\d{3})(\d{4})$/.exec(digits)
  return m ? `+57 ${m[1]} ${m[2]} ${m[3]}` : `+${digits}`
}

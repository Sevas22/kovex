import 'server-only'
import postgres from 'postgres'

/**
 * Una consulta por conexión a la vez.
 *
 * Cuando no queda ninguna conexión libre, postgres.js encadena: manda la
 * siguiente consulta por una conexión que aún no terminó la anterior. Contra
 * Postgres directo es una optimización; contra el pooler de Supabase en modo
 * transacción las dos se cuelgan, la función muere a los 300 s y el sitio se
 * cae. Pasó el 19/12/2026, al lanzar el home más consultas que `max`.
 *
 * `max_pipeline: 0` no sirve para apagarlo: con él `begin` nunca llega a
 * reservar su conexión y se rompen las transacciones. Lo que sí respeta el
 * driver es `onexecute`: si devuelve false, da la conexión por ocupada y las
 * demás consultas esperan su turno en la cola.
 */
function sinEncadenar<T extends object>(sql: T): T {
  return new Proxy(sql, {
    apply(destino, esto, args) {
      const consulta = Reflect.apply(destino as unknown as (...a: unknown[]) => unknown, esto, args)
      // Los fragmentos de sql(objeto) no son promesas y no llevan opciones.
      if (consulta instanceof Promise) {
        const { options } = consulta as unknown as { options: { onexecute?: () => boolean } }
        options.onexecute = () => false
      }
      return consulta
    },
  })
}

function createClient() {
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error('Falta DATABASE_URL. Configúrala en .env.local (ver .env.example).')
  }
  return postgres(url, {
    // El pooler de Supabase (puerto 6543) trabaja en modo transacción: sin sentencias preparadas.
    prepare: false,
    max: process.env.NODE_ENV === 'production' ? 5 : 10,
    idle_timeout: 20,
    connect_timeout: 15,
    onnotice: () => {},
    // Columnas snake_case ↔ propiedades camelCase; undefined se envía como NULL.
    transform: {
      column: { from: postgres.toCamel, to: postgres.fromCamel },
      undefined: null,
    },
    types: {
      // bigint y numeric llegan como texto; en este dominio (ids, pesos, porcentajes) caben en number.
      bigint: {
        to: 20,
        from: [20],
        serialize: (x: number) => String(x),
        parse: (x: string) => Number(x),
      },
      numeric: {
        to: 1700,
        from: [1700],
        serialize: (x: number) => String(x),
        parse: (x: string) => Number(x),
      },
    },
  })
}

type Types = { bigint: number; numeric: number }
export type Sql = postgres.Sql<Types>
export type Tx = postgres.TransactionSql<Types>

const globalForDb = globalThis as unknown as { __kovexSql?: Sql }

/** Cliente único por proceso; se crea al primer uso para que el build no exija DATABASE_URL. */
export function db(): Sql {
  globalForDb.__kovexSql ??= sinEncadenar(createClient())
  return globalForDb.__kovexSql
}

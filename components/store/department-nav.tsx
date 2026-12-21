'use client'

import { Menu } from '@base-ui/react/menu'
import { ChevronDownIcon, LayoutGridIcon, LockIcon, SparklesIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import type { CategoryLink } from '@/lib/types'
import { cn } from '@/lib/utils'

const EMPRESA = [
  { href: '/#nosotros', name: 'Nosotros' },
  { href: '/#como-comprar', name: 'Cómo comprar' },
  { href: '/blog', name: 'Blog' },
]

/**
 * Qué departamentos no caben en la barra.
 *
 * La lista salta de línea y su alto fijo recorta de la segunda en adelante, así
 * que lo que no cabe ya sale oculto desde el servidor, sin scroll y sin que la
 * barra brinque al cargar. Aquí solo se averigua cuáles quedaron recortados,
 * para ofrecerlos en «Más». El observador avisa solo cuando cambia el ancho de
 * la ventana, la letra o la cantidad de departamentos.
 */
function useRecortados(departments: CategoryLink[]) {
  const listRef = useRef<HTMLUListElement>(null)
  const [slugs, setSlugs] = useState<ReadonlySet<string>>(new Set())

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const observer = new IntersectionObserver(
      (entries) =>
        setSlugs((previos) => {
          const siguientes = new Set(previos)
          for (const { target, intersectionRatio } of entries) {
            const slug = (target as HTMLElement).dataset.slug ?? ''
            if (intersectionRatio < 0.5) siguientes.add(slug)
            else siguientes.delete(slug)
          }
          return siguientes
        }),
      { root: list, threshold: 0.5 },
    )
    for (const item of list.children) observer.observe(item)
    return () => observer.disconnect()
  }, [departments])

  return { listRef, slugs }
}

/** El subrayado celeste crece desde la izquierda al pasar el cursor y se queda fijo en la página actual. */
const subrayado =
  'relative after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-brand-cyan after:transition-transform after:duration-200 hover:after:scale-x-100 xl:after:inset-x-4'
/** El contorno de foco va por dentro: por fuera lo cortaría el alto de la barra. */
const foco = 'focus-visible:-outline-offset-4 focus-visible:outline-brand-cyan'

function EnlaceMenu({ href, name, active }: { href: string; name: string; active: boolean }) {
  return (
    <Menu.LinkItem
      closeOnClick
      render={<Link href={href} />}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex rounded-md px-3 py-2 text-sm font-medium outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground',
        active && 'text-primary',
      )}
    >
      {name}
    </Menu.LinkItem>
  )
}

export function DepartmentNav({ departments }: { departments: CategoryLink[] }) {
  const pathname = usePathname()
  const { listRef, slugs } = useRecortados(departments)
  const enMas = departments.filter((d) => slugs.has(d.slug))
  const masActivo = pathname === '/blog' || enMas.some((d) => pathname === `/catalogo/${d.slug}`)

  return (
    <nav aria-label="Departamentos" className="hidden bg-brand-navy text-white md:block">
      <div className="mx-auto flex h-12 max-w-7xl items-stretch px-4">
        <Link
          href="/catalogo"
          aria-current={pathname === '/catalogo' ? 'page' : undefined}
          className={cn(
            'chamfer flex shrink-0 items-center gap-2 bg-brand-blue pr-7 pl-4 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-brand-blue-600',
            foco,
            'focus-visible:outline-white',
          )}
        >
          <LayoutGridIcon className="size-4" aria-hidden="true" />
          Todo el catálogo
        </Link>
        <ul ref={listRef} className="flex h-12 min-w-0 flex-1 flex-wrap overflow-clip">
          {departments.map((d) => {
            const href = `/catalogo/${d.slug}`
            const active = pathname === href
            return (
              // Los recortados quedan invisibles además de fuera de vista, para que
              // el tabulador no se pare en un enlace que no se ve.
              <li key={d.slug} data-slug={d.slug} className={cn('flex h-12', slugs.has(d.slug) && 'invisible')}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center px-3 text-sm font-medium whitespace-nowrap text-white/80 transition-colors hover:text-white xl:px-4',
                    subrayado,
                    foco,
                    active && 'text-white after:scale-x-100',
                  )}
                >
                  {d.name}
                </Link>
              </li>
            )
          })}
        </ul>
        {/* Distintivo rojo: los departamentos son permanentes y van en el azul
            de la barra; esto es temporal y tiene que saltar a la vista o se
            pierde entre ellos. Va fuera de la lista para que nunca se recorte. */}
        <Link
          href="/temporadas"
          aria-current={pathname === '/temporadas' ? 'page' : undefined}
          className={cn(
            // h-7 con my-2.5 deja la píldora centrada en la barra de 48 px.
            'my-2.5 ml-3 flex h-7 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-colors',
            pathname === '/temporadas' ? 'bg-brand-red-600' : 'bg-brand-red hover:bg-brand-red-600',
          )}
        >
          <SparklesIcon className="size-4" aria-hidden="true" />
          Temporadas
        </Link>
        {/* Sin modal: abrir un menú de la barra no debe congelar el scroll de la página. */}
        <DropdownMenu modal={false}>
          <Menu.Trigger
            openOnHover
            delay={80}
            className={cn(
              'group ml-2 flex shrink-0 cursor-pointer items-center gap-1.5 px-3 text-sm font-medium text-white/80 transition-colors hover:text-white data-popup-open:text-white',
              subrayado,
              foco,
              'data-popup-open:after:scale-x-100 xl:after:inset-x-3',
              masActivo && 'text-white after:scale-x-100',
            )}
          >
            Más
            <ChevronDownIcon
              className="size-4 transition-transform duration-200 group-data-popup-open:rotate-180"
              aria-hidden="true"
            />
          </Menu.Trigger>
          <DropdownMenuContent align="end" sideOffset={0} className="w-60 rounded-t-none p-1.5 shadow-lg">
            {enMas.length > 0 && (
              <>
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-3 pt-2">Más departamentos</DropdownMenuLabel>
                  {enMas.map((d) => {
                    const href = `/catalogo/${d.slug}`
                    return <EnlaceMenu key={d.slug} href={href} name={d.name} active={pathname === href} />
                  })}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-3 pt-2">KOVEX</DropdownMenuLabel>
              {EMPRESA.map((e) => (
                <EnlaceMenu key={e.href} {...e} active={pathname === e.href} />
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {/* Atajo al panel para el equipo de KOVEX. Discreto a propósito: la
            contraseña es la que protege, pero no hace falta anunciar la puerta.
            /admin ya está excluido en robots.txt. */}
        <Link
          href="/admin"
          title="Panel administrativo"
          aria-label="Panel administrativo"
          className={cn(
            'ml-1 hidden shrink-0 items-center border-l border-white/10 pr-1 pl-3 text-white/40 transition-colors hover:text-brand-cyan lg:flex',
            foco,
          )}
        >
          <LockIcon className="size-4" strokeWidth={1.8} aria-hidden="true" />
        </Link>
      </div>
    </nav>
  )
}

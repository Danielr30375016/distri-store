// Utilidades de SEO: URLs absolutas, slugs, metadatos y datos estructurados (schema.org).
// Se puede importar desde componentes de cliente: no usa la base de datos.
import type { Metadata } from 'next'
import { site } from './site'

/** URL pública del sitio, sin "/" final. Se configura con NEXT_PUBLIC_SITE_URL. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Imagen por defecto para compartir en redes (generada en /api/og). */
export const DEFAULT_OG_IMAGE = '/api/og'

/** "Taladro Inalámbrico 18V" -> "taladro-inalambrico-18v" */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

/** URL amigable de un producto: /productos/12-taladro-inalambrico-18v */
export function productPath(p: { id: number; name: string }): string {
  const slug = slugify(p.name)
  return slug ? `/productos/${p.id}-${slug}` : `/productos/${p.id}`
}

export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  return `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`
}

export function finalPrice(p: { price: number; discount: number }): number {
  return p.discount > 0 ? Math.round(p.price * (1 - p.discount / 100)) : p.price
}

/** Recorta un texto para meta description (~155 caracteres) sin cortar palabras. */
export function truncate(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return clean.slice(0, clean.lastIndexOf(' ', max - 1)).replace(/[.,;:]$/, '') + '…'
}

/** Metadatos consistentes por página: título, descripción, canonical, Open Graph y Twitter. */
export function pageMetadata(opts: {
  title?: string
  absoluteTitle?: string
  description: string
  path: string
  image?: string
  noIndex?: boolean
}): Metadata {
  const image = absoluteUrl(opts.image || DEFAULT_OG_IMAGE)
  const ogTitle = opts.absoluteTitle ?? (opts.title ? `${opts.title} | ${site.name}` : site.name)
  return {
    title: opts.absoluteTitle ? { absolute: opts.absoluteTitle } : opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      type: 'website',
      locale: 'es_CO',
      siteName: site.name,
      url: opts.path,
      title: ogTitle,
      description: opts.description,
      images: [{ url: image, alt: ogTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: opts.description,
      images: [image],
    },
    ...(opts.noIndex ? { robots: { index: false, follow: true } } : {}),
  }
}

/* ----------------------------- Datos estructurados ----------------------------- */

interface ProductLike {
  id: number
  name: string
  desc: string
  price: number
  discount: number
  images: string[]
  brand: string | null
  reference: string | null
  category: string
  stock: boolean
  quantity: number
}

/** Ficha de producto para Google (precio, disponibilidad, marca, imágenes). */
export function productJsonLd(p: ProductLike) {
  const available = p.stock && p.quantity > 0
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.desc,
    sku: p.reference || String(p.id),
    category: p.category,
    image: p.images.length ? p.images.map(absoluteUrl) : [absoluteUrl(DEFAULT_OG_IMAGE)],
    ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(productPath(p)),
      priceCurrency: 'COP',
      price: finalPrice(p),
      itemCondition: 'https://schema.org/NewCondition',
      availability: available ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Organization', name: site.name },
    },
  }
}

/** Migas de pan: Inicio > Catálogo > Categoría > Producto */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  }
}

/** Ferretería física (aparece en búsquedas locales y Google Maps). */
export function localBusinessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HardwareStore',
    name: site.name,
    description: site.seoDescription,
    url: SITE_URL,
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    telephone: site.phoneDisplay.replace(/\s+/g, ''),
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address,
      addressLocality: 'Bogotá',
      addressRegion: 'Bogotá D.C.',
      addressCountry: 'CO',
    },
    geo: { '@type': 'GeoCoordinates', latitude: site.map.lat, longitude: site.map.lng },
    openingHours: site.openingHoursSchema,
    priceRange: '$$',
    paymentAccepted: 'PSE, Nequi, Tarjeta de crédito, Tarjeta débito, Efectivo',
    currenciesAccepted: 'COP',
  }
}

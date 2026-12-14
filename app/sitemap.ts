import type { MetadataRoute } from 'next'
import { prisma } from '../lib/db'
import { SITE_URL, productPath } from '../lib/seo'

// /sitemap.xml — lista de páginas para Google. Se genera en cada petición para incluir
// los productos y categorías creados desde el admin.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const base: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/productos`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/productos?oferta=1`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
    { url: `${SITE_URL}/marcas`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
  ]

  // Se consulta la BD directamente (sin los productos de ejemplo de lib/data.ts):
  // si la BD falla, el sitemap solo lleva las páginas fijas.
  try {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({ select: { id: true, name: true } }),
      prisma.category.findMany({ select: { name: true } }),
    ])
    return [
      ...base,
      ...categories.map(c => ({
        url: `${SITE_URL}/productos?categoria=${encodeURIComponent(c.name)}`,
        lastModified: now,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
      ...products.map(p => ({
        url: `${SITE_URL}${productPath(p)}`,
        lastModified: now,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
    ]
  } catch (err) {
    console.error('[sitemap] No se pudo leer la base de datos:', err)
    return base
  }
}

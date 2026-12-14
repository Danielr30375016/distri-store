import type { MetadataRoute } from 'next'
import { SITE_URL } from '../lib/seo'

// /robots.txt — qué puede rastrear Google y dónde está el sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/carrito', '/pedido/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}

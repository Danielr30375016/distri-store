import CatalogClient from '@/components/CatalogClient'
import { getProducts, getActiveBanners } from '@/lib/data'
import type { Metadata } from 'next'
import { site } from '@/lib/site'
import { pageMetadata } from '@/lib/seo'

// Datos siempre frescos para reflejar cambios del admin sin rebuild.
export const dynamic = 'force-dynamic'

type CatalogParams = { categoria?: string; subcategoria?: string; marca?: string; q?: string; oferta?: string }

// Título y descripción según el filtro: "Taladros en Bogotá", "Productos Stanley", "Ofertas"...
export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<CatalogParams>
}): Promise<Metadata> {
  const p = (searchParams ? await searchParams : undefined) ?? {}
  const clip = (v?: string) => (v ?? '').trim().slice(0, 60)
  const categoria = clip(p.categoria)
  const marca = clip(p.marca)

  // Resultados de búsqueda interna: útiles para el cliente, pero no se indexan
  if (p.q) {
    return pageMetadata({
      title: `Resultados para "${clip(p.q)}"`,
      description: site.seoDescription,
      path: '/productos',
      noIndex: true,
    })
  }
  if (categoria) {
    return pageMetadata({
      title: `${categoria} en Bogotá`,
      description: `Compra ${categoria.toLowerCase()} en ${site.name}, ferretería en Bogotá. Precios actualizados, pago seguro en línea (PSE, Nequi y tarjetas) o pedido por WhatsApp.`,
      path: `/productos?categoria=${encodeURIComponent(categoria)}`,
    })
  }
  if (marca) {
    return pageMetadata({
      title: `Productos ${marca}`,
      description: `Herramientas y productos ${marca} en ${site.name}, ferretería en Bogotá. Compra en línea con pago seguro.`,
      path: `/productos?marca=${encodeURIComponent(marca)}`,
    })
  }
  if (p.oferta === '1' || p.oferta === 'true') {
    return pageMetadata({
      title: 'Ofertas en herramientas',
      description: `Descuentos en herramientas y materiales en ${site.name}, ferretería en Bogotá. Aprovecha las ofertas de la semana.`,
      path: '/productos?oferta=1',
    })
  }
  return pageMetadata({
    title: 'Catálogo de herramientas y materiales',
    description: `Catálogo completo de ${site.name}: herramientas manuales y eléctricas, materiales y suministros en Bogotá. Compra en línea con pago seguro.`,
    path: '/productos',
  })
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams?: Promise<CatalogParams>
}) {
  const [products, banners] = await Promise.all([getProducts(), getActiveBanners()])
  const params = searchParams ? await searchParams : undefined

  // Título principal (H1) para Google y lectores de pantalla, según el filtro
  const h1 = params?.categoria
    ? `${params.categoria} en Bogotá`
    : params?.marca
      ? `Productos ${params.marca}`
      : params?.oferta === '1' || params?.oferta === 'true'
        ? 'Ofertas en herramientas y material eléctrico'
        : `Catálogo de ${site.name}: ferretería y material eléctrico`

  return (
    <>
    <h1 className="sr-only">{h1}</h1>
    <CatalogClient
      products={products}
      banners={banners}
      initialCategory={params?.categoria ?? ''}
      initialSubcategory={params?.subcategoria ?? ''}
      initialBrand={params?.marca ?? ''}
      initialSearch={params?.q ?? ''}
      initialOffers={params?.oferta === '1' || params?.oferta === 'true'}
    />
    </>
  )
}

import { notFound, permanentRedirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getProductById, getProducts } from '@/lib/data'
import { site } from '@/lib/site'
import JsonLd from '@/components/JsonLd'
import {
  breadcrumbJsonLd,
  finalPrice,
  pageMetadata,
  productJsonLd,
  productPath,
  truncate,
} from '@/lib/seo'
import ProductDetail from './ProductDetail'

// Ficha de producto renderizada en el SERVIDOR (antes era 100 % cliente y Google
// solo veía "Cargando..."). URL amigable: /productos/12-taladro-inalambrico-18v
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

/** Acepta "12" y "12-taladro-inalambrico" (solo importa el número inicial). */
async function loadProduct(param: string) {
  const match = /^(\d{1,9})(?:-|$)/.exec(decodeURIComponent(param))
  if (!match) return null
  return getProductById(Number(match[1]))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await loadProduct((await params).id)
  if (!product) return { title: 'Producto no encontrado', robots: { index: false } }

  const price = finalPrice(product).toLocaleString('es-CO')
  const brand = product.brand ? ` ${product.brand}` : ''
  return pageMetadata({
    title: `${product.name}${brand}`,
    description: truncate(`${product.name}${brand} por $${price}. ${product.desc} Compra en línea en ${site.name}, ferretería en Bogotá.`),
    path: productPath(product),
    image: product.images[0],
  })
}

export default async function ProductPage({ params }: Props) {
  const raw = (await params).id
  const product = await loadProduct(raw)
  if (!product) notFound()

  // Redirige /productos/12 o un slug viejo a la URL canónica (evita contenido duplicado)
  const canonical = productPath(product)
  if (`/productos/${decodeURIComponent(raw)}` !== canonical) permanentRedirect(canonical)

  // Relacionados: primero de la misma categoría (orden estable, sin azar)
  const others = (await getProducts()).filter(p => p.id !== product.id)
  const sameCat = others.filter(p => p.category === product.category)
  const relacionados = [...sameCat, ...others.filter(p => p.category !== product.category)].slice(0, 3)

  return (
    <>
      <JsonLd data={productJsonLd(product)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Inicio', path: '/' },
          { name: 'Catálogo', path: '/productos' },
          { name: product.category, path: `/productos?categoria=${encodeURIComponent(product.category)}` },
          { name: product.name, path: canonical },
        ])}
      />
      <ProductDetail product={product} relacionados={relacionados} />
    </>
  )
}

import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Página no encontrada',
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-orange-50 dark:bg-neutral-950">
      <p className="text-7xl mb-4">🔧</p>
      <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-gray-900 dark:text-white mb-3">
        Página no encontrada
      </h1>
      <p className="text-gray-500 dark:text-neutral-400 mb-8 max-w-md">
        Puede que el producto ya no esté disponible o que el enlace tenga un error.
      </p>
      <div className="flex flex-wrap gap-3 justify-center">
        <Link href="/productos" className="bg-orange-600 hover:bg-orange-500 text-black font-black px-6 py-3 rounded-xl uppercase text-sm">
          Ver catálogo
        </Link>
        <Link href="/" className="border border-gray-300 dark:border-neutral-700 font-bold px-6 py-3 rounded-xl uppercase text-sm text-gray-700 dark:text-neutral-200">
          Ir al inicio
        </Link>
      </div>
    </div>
  )
}

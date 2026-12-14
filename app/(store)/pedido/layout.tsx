import type { Metadata } from 'next'

// Las páginas de pedidos son privadas (cada una tiene la referencia del cliente).
export const metadata: Metadata = {
  title: 'Estado del pedido',
  robots: { index: false, follow: false },
}

export default function OrderLayout({ children }: { children: React.ReactNode }) {
  return children
}

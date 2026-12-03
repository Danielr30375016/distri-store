import type { Metadata } from 'next'

// El panel de administración nunca debe aparecer en Google.
export const metadata: Metadata = {
  title: 'Administración',
  robots: { index: false, follow: false },
}

export default function AdminGroupLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

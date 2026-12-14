import './globals.css'
import { Inter } from 'next/font/google'
import { CartProvider } from '../src/context/CartContext'
import { ThemeProvider } from '../src/context/ThemeContext'
import type { Metadata, Viewport } from 'next'
import { site } from '../lib/site'
import { SITE_URL, DEFAULT_OG_IMAGE } from '../lib/seo'

const inter = Inter({ subsets: ['latin'] })

// Metadatos globales. Cada página puede sobrescribir título, descripción e imagen.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.seoDescription,
  applicationName: site.name,
  keywords: [
    'ferretería', 'ferretería Bogotá', 'ferretería al por mayor', 'material eléctrico',
    'eléctricos residenciales', 'eléctricos comerciales', 'eléctricos industriales',
    'herramienta manual', 'herramienta eléctrica', 'suministros industriales', site.name,
  ],
  openGraph: {
    type: 'website',
    locale: 'es_CO',
    siteName: site.name,
    title: `${site.name} | ${site.tagline}`,
    description: site.seoDescription,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: site.name }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} | ${site.tagline}`,
    description: site.seoDescription,
    images: [DEFAULT_OG_IMAGE],
  },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#ea580c',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('ds-theme');if(t==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.add('dark')}}catch(e){}})();`,
          }}
        />
      </head>
      <body suppressHydrationWarning className={`${inter.className} bg-orange-50 dark:bg-black text-gray-900 dark:text-white min-h-screen transition-colors duration-300`}>
        <ThemeProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
import { ImageResponse } from 'next/og'
import { site } from '../../../lib/site'

// Imagen de vista previa (1200x630) que se muestra al compartir la tienda en WhatsApp,
// Facebook, Instagram, X, etc. Se genera con los datos de lib/site.ts.
export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: 'linear-gradient(135deg, #0a0a0a 0%, #1c1917 60%, #431407 100%)',
          color: 'white',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 96, fontWeight: 900, letterSpacing: -4 }}>
          <span>DISTRI</span>
          <span style={{ color: '#f97316' }}>STORE</span>
        </div>
        <div style={{ fontSize: 44, marginTop: 24, color: '#e5e5e5' }}>{site.tagline}</div>
        <div style={{ display: 'flex', fontSize: 30, marginTop: 48, color: '#a3a3a3' }}>
          Ferretería · Eléctricos · Herramientas — Al por mayor y al detal
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 56,
            height: 12,
            width: 260,
            borderRadius: 6,
            background: '#f97316',
          }}
        />
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' },
    }
  )
}

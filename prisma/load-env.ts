// Carga las variables de entorno para los scripts de la terminal (tsx).
// Debe importarse PRIMERO: los `import` se ejecutan antes que el resto del código,
// así que llamar a config() después de importar lib/db llega tarde.
import { config } from 'dotenv'

config({ path: '.env.local' }) // tiene prioridad, igual que en Next.js
config() // .env (no sobrescribe lo que ya cargó .env.local)

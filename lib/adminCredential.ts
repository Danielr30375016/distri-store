// Contraseña del admin guardada en la base de datos (tabla AdminCredential, fila id = 1).
// Sin dependencias de Next.js: la usan las rutas API y el script `npm run admin:password`.
import bcrypt from 'bcryptjs'
import { prisma } from './db'


export const MIN_PASSWORD_LENGTH = 10

/** Hash vigente: el de la base de datos o, si aún no existe, el de ADMIN_PASSWORD_HASH. */
export async function getAdminPasswordHash(): Promise<string | null> {
  try {
    const row = await prisma.adminCredential.findUnique({ where: { id: 1 } })
    if (row?.passwordHash) return row.passwordHash
  } catch (err) {
    console.error('[auth] No se pudo leer AdminCredential, se usa ADMIN_PASSWORD_HASH:', err)
  }
  return process.env.ADMIN_PASSWORD_HASH || null
}

export async function getPasswordChangedAt(): Promise<Date | null> {
  try {
    const row = await prisma.adminCredential.findUnique({
      where: { id: 1 },
      select: { passwordChangedAt: true },
    })
    return row?.passwordChangedAt ?? null
  } catch {
    return null
  }
}

/** Guarda una contraseña nueva (bcrypt, costo 12) e invalida las sesiones anteriores. */
export async function setAdminPassword(newPassword: string): Promise<void> {
  const passwordHash = await bcrypt.hash(newPassword, 12)
  const now = new Date()
  await prisma.adminCredential.upsert({
    where: { id: 1 },
    create: { id: 1, passwordHash, passwordChangedAt: now },
    update: { passwordHash, passwordChangedAt: now },
  })
}

/** Reglas para una contraseña nueva. Devuelve el error o null si es válida. */
export function validateNewPassword(password: unknown): string | null {
  if (typeof password !== 'string') return 'Contraseña inválida'
  if (password.length < MIN_PASSWORD_LENGTH) return `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`
  // bcrypt solo usa los primeros 72 bytes
  if (new TextEncoder().encode(password).length > 72) return 'La contraseña es demasiado larga (máximo 72 caracteres)'
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Usa letras y números'
  return null
}

import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { getAdminPasswordHash, setAdminPassword, validateNewPassword } from '../../../../lib/adminCredential'
import {
  requireAdmin,
  createAdminSession,
  setAdminSessionCookie,
  getClientIp,
  isIpLocked,
  registerFailedAttempt,
  clearFailedAttempts,
} from '../../../../lib/auth'

/**
 * POST { currentPassword, newPassword, confirmPassword }
 * Cambia la contraseña del admin. Exige la contraseña actual (comparte el bloqueo por
 * intentos fallidos con el login) y cierra las demás sesiones abiertas.
 */
export async function POST(request: Request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  const ip = getClientIp(request)
  if (await isIpLocked(ip)) {
    return NextResponse.json({ error: 'Demasiados intentos fallidos. Intenta en unos minutos.' }, { status: 429 })
  }

  const body = await request.json().catch(() => null)
  const { currentPassword, newPassword, confirmPassword } = body ?? {}

  const currentHash = await getAdminPasswordHash()
  const currentOk =
    typeof currentPassword === 'string' && !!currentHash && (await bcrypt.compare(currentPassword, currentHash))
  if (!currentOk) {
    await registerFailedAttempt(ip)
    return NextResponse.json({ error: 'La contraseña actual no es correcta' }, { status: 400 })
  }

  const invalid = validateNewPassword(newPassword)
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 })
  if (newPassword !== confirmPassword) {
    return NextResponse.json({ error: 'La confirmación no coincide' }, { status: 400 })
  }
  if (newPassword === currentPassword) {
    return NextResponse.json({ error: 'La nueva contraseña debe ser distinta a la actual' }, { status: 400 })
  }

  try {
    await setAdminPassword(newPassword)
    await clearFailedAttempts(ip)
    // Nueva sesión para este equipo; las demás quedan cerradas
    await setAdminSessionCookie(await createAdminSession())
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/password] Error guardando la contraseña:', err)
    return NextResponse.json({ error: 'No se pudo guardar la contraseña' }, { status: 500 })
  }
}

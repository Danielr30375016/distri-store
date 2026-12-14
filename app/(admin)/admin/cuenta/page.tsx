'use client'
import { useState } from 'react'
import Link from 'next/link'

// Cambiar la contraseña del panel de administración.
export default function AdminAccountPage() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMsg(null)
    if (form.newPassword !== form.confirmPassword) {
      setMsg({ ok: false, text: 'La confirmación no coincide' })
      return
    }
    setSaving(true)
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json().catch(() => ({}))
      if (res.status === 401) {
        window.location.href = '/admin/login'
        return
      }
      if (!res.ok) {
        setMsg({ ok: false, text: data.error ?? 'No se pudo cambiar la contraseña' })
        return
      }
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setMsg({ ok: true, text: 'Contraseña actualizada. Las sesiones abiertas en otros equipos se cerraron.' })
    } catch {
      setMsg({ ok: false, text: 'Error de conexión' })
    } finally {
      setSaving(false)
    }
  }

  const input =
    'w-full bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-500'

  return (
    <div className="min-h-screen bg-orange-50 dark:bg-neutral-950 text-gray-900 dark:text-white">
      <div className="bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-neutral-800 px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-black tracking-tighter">
          DISTRI<span className="text-orange-500">STORE</span>
          <span className="text-gray-400 dark:text-neutral-500 font-medium text-sm ml-2">/ Cuenta</span>
        </h1>
        <Link href="/admin" className="text-sm font-bold text-orange-500 hover:underline">← Productos</Link>
      </div>

      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl p-6">
          <h2 className="text-lg font-black uppercase tracking-tighter mb-1">Cambiar contraseña</h2>
          <p className="text-xs text-gray-500 dark:text-neutral-400 mb-6">
            Mínimo 10 caracteres, con letras y números. Al cambiarla se cierran las sesiones abiertas en otros equipos.
          </p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Contraseña actual"
              value={form.currentPassword}
              onChange={e => setForm({ ...form, currentPassword: e.target.value })}
              className={input}
              required
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Nueva contraseña"
              value={form.newPassword}
              onChange={e => setForm({ ...form, newPassword: e.target.value })}
              className={input}
              minLength={10}
              required
            />
            <input
              type="password"
              autoComplete="new-password"
              placeholder="Repite la nueva contraseña"
              value={form.confirmPassword}
              onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
              className={input}
              minLength={10}
              required
            />
            {msg && (
              <p className={`text-sm font-bold ${msg.ok ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>{msg.text}</p>
            )}
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-black font-black py-3 rounded-xl uppercase tracking-tighter"
            >
              {saving ? 'Guardando…' : 'Cambiar contraseña'}
            </button>
          </form>
        </div>
        <p className="text-xs text-gray-400 dark:text-neutral-500 mt-6 text-center">
          ¿Olvidaste la contraseña? El desarrollador puede poner una nueva con <code>npm run admin:password</code>.
        </p>
      </div>
    </div>
  )
}

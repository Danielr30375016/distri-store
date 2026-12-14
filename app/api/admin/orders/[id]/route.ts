import { NextResponse } from 'next/server'
import { requireAdmin } from '../../../../../lib/auth'
import { cancelPendingOrder, updateFulfillment } from '../../../../../lib/orders'
import { firstZodError, fulfillmentSchema, parseId } from '../../../../../lib/validation'
import { sendShippingUpdateEmail } from '../../../../../lib/email'

/**
 * PATCH { action: 'cancel' }       — cancela un pedido pendiente y devuelve el stock.
 * PATCH { action: 'fulfillment', fulfillmentStatus, carrier?, trackingNumber?, shippingCost?, adminNotes? }
 *                                  — actualiza el despacho de un pedido pagado y, si cambia
 *                                    el estado, le avisa al cliente por correo.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  const id = parseId((await params).id)
  if (!id) return NextResponse.json({ error: 'ID inválido' }, { status: 400 })

  const body = await request.json().catch(() => null)

  if (body?.action === 'cancel') {
    const ok = await cancelPendingOrder(id)
    if (!ok) return NextResponse.json({ error: 'Solo se pueden cancelar pedidos pendientes' }, { status: 409 })
    return NextResponse.json({ success: true })
  }

  if (body?.action === 'fulfillment') {
    const parsed = fulfillmentSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 })
    }
    const result = await updateFulfillment(id, parsed.data)
    if ('error' in result) return NextResponse.json({ error: result.error }, { status: 409 })

    let emailed = false
    if (result.changed && result.order.fulfillmentStatus !== 'NEW') {
      try {
        await sendShippingUpdateEmail(result.order)
        emailed = Boolean(process.env.RESEND_API_KEY)
      } catch (err) {
        console.error('[admin/orders] Error enviando correo de despacho:', err)
      }
    }
    return NextResponse.json({ success: true, emailed })
  }

  return NextResponse.json({ error: 'Acción no soportada' }, { status: 400 })
}

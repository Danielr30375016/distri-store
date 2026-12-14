import { Resend } from 'resend'
import { site } from './site'

// Correos automáticos (gratis con el plan básico de Resend).
//   RESEND_API_KEY                  → activa los correos (sin ella se omiten)
//   ORDER_NOTIFICATIONS_FROM_EMAIL  → remitente, de un dominio verificado en Resend
//   ORDER_NOTIFICATIONS_TO_EMAIL    → a dónde llegan los avisos de pedidos nuevos
//                                     (ej. el Gmail de la empresa). Si falta, se usa site.email

interface OrderForEmail {
  id: number
  reference: string
  customerName: string
  email: string
  phone: string
  address: string
  total: number
  items: { name: string; price: number; quantity: number }[]
  city?: string | null
  deliveryMethod?: string | null
  documentType?: string | null
  documentNumber?: string | null
  invoiceName?: string | null
  paymentMethod?: string | null
  fulfillmentStatus?: string | null
  carrier?: string | null
  trackingNumber?: string | null
  shippingCost?: number | null
}

function getResend(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return null
  return new Resend(apiKey)
}

function fromAddress(): string {
  return process.env.ORDER_NOTIFICATIONS_FROM_EMAIL ?? `pedidos@${site.name.toLowerCase()}.com`
}

function adminAddress(): string {
  return process.env.ORDER_NOTIFICATIONS_TO_EMAIL || site.email
}

/** Escapa HTML: el nombre/dirección los escribe el cliente y podrían traer <a>, <img>, etc. */
function esc(value: string | null | undefined): string {
  return (value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function baseUrl(): string | null {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || null
}

function orderUrl(reference: string): string | null {
  const base = baseUrl()
  return base ? `${base}/pedido/${encodeURIComponent(reference)}` : null
}

function formatCOP(value: number): string {
  return `$${value.toLocaleString('es-CO')}`
}

function itemsHtml(items: OrderForEmail['items']): string {
  return `<table cellpadding="6" style="border-collapse:collapse">${items
    .map(
      i =>
        `<tr><td>${esc(i.name)}</td><td>x${i.quantity}</td><td align="right">${formatCOP(i.price * i.quantity)}</td></tr>`
    )
    .join('')}</table>`
}

function deliveryText(order: OrderForEmail): string {
  if (order.deliveryMethod === 'PICKUP') return `Recoge en tienda (${esc(site.address)}, ${esc(site.city)})`
  return `${esc(order.address)}${order.city ? `, ${esc(order.city)}` : ''}`
}

function orderLink(order: OrderForEmail): string {
  const url = orderUrl(order.reference)
  return url ? `<p><a href="${url}">Ver el estado de tu pedido</a></p>` : ''
}

export async function sendOrderConfirmation(order: OrderForEmail): Promise<void> {
  const resend = getResend()
  if (!resend) {
    console.warn('[email] RESEND_API_KEY no configurada, se omite el envío de confirmación')
    return
  }
  await resend.emails.send({
    from: fromAddress(),
    to: order.email,
    subject: `Pedido ${order.reference} recibido - ${site.name}`,
    html: `
      <h2>¡Gracias por tu pedido, ${esc(order.customerName)}!</h2>
      <p>Recibimos tu pedido <b>${order.reference}</b>. Te avisaremos cuando el pago sea confirmado.</p>
      ${orderLink(order)}
      ${itemsHtml(order.items)}
      <p><strong>Total productos: ${formatCOP(order.total)}</strong></p>
      <p>Entrega: ${deliveryText(order)}</p>
    `,
  })
}

export async function sendPaymentConfirmedEmail(order: OrderForEmail): Promise<void> {
  const resend = getResend()
  if (!resend) return
  await resend.emails.send({
    from: fromAddress(),
    to: order.email,
    subject: `Pago confirmado - Pedido ${order.reference}`,
    html: `
      <h2>¡Tu pago fue confirmado!</h2>
      <p>El pedido <b>${order.reference}</b> por ${formatCOP(order.total)} ya está en preparación.</p>
      ${itemsHtml(order.items)}
      <p>Entrega: ${deliveryText(order)}</p>
      ${order.deliveryMethod === 'PICKUP' ? `<p>Te avisaremos cuando esté listo para recoger. Horario: ${esc(site.hours)}.</p>` : `<p>${esc(site.shippingNote)}</p>`}
      <p>Tu <b>factura electrónica</b> te llegará a este correo por parte de ${esc(site.name)}.</p>
      ${orderLink(order)}
      <p>¿Dudas? Escríbenos por WhatsApp: ${esc(site.phoneDisplay)}</p>
    `,
  })
}

/** Aviso al dueño: todo lo necesario para despachar y facturar el pedido. */
export async function sendAdminOrderAlert(order: OrderForEmail): Promise<void> {
  const resend = getResend()
  if (!resend) return
  const admin = baseUrl() ? `<p><a href="${baseUrl()}/admin/pedidos">Abrir pedidos en el admin</a></p>` : ''
  const phoneDigits = order.phone.replace(/\D/g, '').replace(/^(?!57)(\d{10})$/, '57$1')
  await resend.emails.send({
    from: fromAddress(),
    to: adminAddress(),
    subject: `🛒 Nuevo pedido pagado ${order.reference} - ${formatCOP(order.total)}`,
    html: `
      <h2>Nuevo pago confirmado</h2>
      <p><b>Pedido:</b> ${order.reference} · <b>Pago:</b> ${esc(order.paymentMethod || 'Wompi')}</p>
      ${itemsHtml(order.items)}
      <p><strong>Total productos: ${formatCOP(order.total)}</strong> (el envío se cobra aparte)</p>

      <h3>Cliente</h3>
      <p>${esc(order.customerName)}<br>
         Tel: ${esc(order.phone)} · <a href="https://wa.me/${phoneDigits}">Escribir por WhatsApp</a><br>
         Correo: ${esc(order.email)}</p>

      <h3>Entrega</h3>
      <p>${order.deliveryMethod === 'PICKUP' ? 'RECOGE EN TIENDA' : 'ENVÍO A DOMICILIO'}<br>${deliveryText(order)}</p>

      <h3>Datos para la factura electrónica</h3>
      <p>${esc(order.documentType || '-')} ${esc(order.documentNumber || '')}
         ${order.invoiceName ? `<br>Razón social: ${esc(order.invoiceName)}` : `<br>A nombre de: ${esc(order.customerName)}`}
         <br>Correo de envío de la factura: ${esc(order.email)}</p>
      ${admin}
    `,
  })
}

const FULFILLMENT_TEXT: Record<string, { subject: string; body: string }> = {
  PREPARING: { subject: 'Estamos preparando tu pedido', body: 'Tu pedido está en preparación.' },
  SHIPPED: { subject: 'Tu pedido va en camino 🚚', body: 'Tu pedido fue despachado.' },
  DELIVERED: { subject: 'Tu pedido fue entregado ✅', body: '¡Tu pedido fue entregado! Gracias por comprar con nosotros.' },
}

/** Aviso al cliente cuando el admin cambia el estado del despacho. */
export async function sendShippingUpdateEmail(order: OrderForEmail): Promise<void> {
  const resend = getResend()
  const text = order.fulfillmentStatus ? FULFILLMENT_TEXT[order.fulfillmentStatus] : undefined
  if (!resend || !text) return
  const pickupReady = order.deliveryMethod === 'PICKUP' && order.fulfillmentStatus === 'SHIPPED'
  await resend.emails.send({
    from: fromAddress(),
    to: order.email,
    subject: `${pickupReady ? 'Tu pedido está listo para recoger' : text.subject} - ${order.reference}`,
    html: `
      <h2>${pickupReady ? 'Tu pedido está listo para recoger' : text.body}</h2>
      <p>Pedido <b>${order.reference}</b></p>
      ${pickupReady ? `<p>Puedes recogerlo en ${esc(site.address)}, ${esc(site.city)}. Horario: ${esc(site.hours)}.</p>` : ''}
      ${order.carrier ? `<p><b>Transportadora:</b> ${esc(order.carrier)}</p>` : ''}
      ${order.trackingNumber ? `<p><b>Número de guía:</b> ${esc(order.trackingNumber)}</p>` : ''}
      ${orderLink(order)}
      <p>¿Dudas? Escríbenos por WhatsApp: ${esc(site.phoneDisplay)}</p>
    `,
  })
}

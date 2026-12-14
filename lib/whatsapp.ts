import { site } from './site'

/** Enlace de WhatsApp al número de la tienda con un mensaje prellenado. */
export function whatsappLink(message: string): string {
  return `https://wa.me/${site.phoneWhatsapp}?text=${encodeURIComponent(message)}`
}

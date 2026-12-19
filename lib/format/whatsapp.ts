/**
 * Construit un lien wa.me propre avec numéro international (sans + ni espaces)
 * et un message pré-rempli encodé.
 */
export function buildWhatsAppUrl(phone: string, message?: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (!message) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

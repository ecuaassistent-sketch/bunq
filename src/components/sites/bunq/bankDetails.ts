
export const DEPOSIT_ACCOUNT = {
  beneficiary: "bunq B.V.",
  bank: "bunq — Ámsterdam, Países Bajos",
  iban: "NL24 BUNQ 2098 7654 32",
  bic: "BUNQNL2A",
  country: "Países Bajos",
};

// Número de WhatsApp para el handoff de ventas (configurable por entorno).
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "34600000000").replace(/\D/g, "");

export function whatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Normaliza un número (solo dígitos) y usa el global como respaldo si viene vacío. */
export function waNumber(raw?: string | null): string {
  const n = (raw ?? "").replace(/\D/g, "");
  return n || WHATSAPP_NUMBER;
}

/** Enlace de WhatsApp a un número concreto (el que el admin puso para el usuario). */
export function waLink(number: string | null | undefined, message: string): string {
  return `https://wa.me/${waNumber(number)}?text=${encodeURIComponent(message)}`;
}

export const eurFmt = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

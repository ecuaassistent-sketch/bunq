const DNI_LETTERS = "TRWAGMYFPDXBNJZSQVHLCKE";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeSpanishDni(raw: string): string {
  return raw.trim().toUpperCase().replace(/[\s.-]/g, "");
}

export function isValidSpanishDni(raw: string): boolean {
  const normalized = normalizeSpanishDni(raw);
  const match = /^(\d{8})([A-Z])$/.exec(normalized);
  if (!match) return false;
  const expected = DNI_LETTERS[Number(match[1]) % 23];
  return match[2] === expected;
}

export type ParsedIdentifier =
  | { kind: "email"; email: string; dni: null }
  | { kind: "dni"; email: string; dni: string }
  | { kind: "invalid"; error: string };

export function parseEmailOrSpanishDni(raw: string): ParsedIdentifier {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { kind: "invalid", error: "Escribe tu correo electrónico o DNI." };
  }
  if (trimmed.includes("@")) {
    const email = trimmed.toLowerCase();
    if (!EMAIL_RE.test(email)) {
      return { kind: "invalid", error: "Introduce un correo válido." };
    }
    return { kind: "email", email, dni: null };
  }
  const dni = normalizeSpanishDni(trimmed);
  if (!isValidSpanishDni(dni)) {
    return {
      kind: "invalid",
      error: "Introduce un correo válido o un DNI español válido (8 números y letra).",
    };
  }
  return {
    kind: "dni",
    email: `dni-${dni.toLowerCase()}@dni.bunq.local`,
    dni,
  };
}

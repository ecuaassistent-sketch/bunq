import { randomInt } from "node:crypto";

export type GeneratedCard = {
  brand: string;
  number: string;
  holder: string;
  expiry: string;
  cvv: string;
};

function luhnCheckDigit(partial: string): number {
  let sum = 0;
  let double = true; // next digit (from the right of the full number) is doubled
  for (let i = partial.length - 1; i >= 0; i--) {
    let d = partial.charCodeAt(i) - 48;
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return (10 - (sum % 10)) % 10;
}

/** Generates a bunq-branded, Luhn-valid 16-digit virtual card. Demo data only. */
export function generateCard(holder: string): GeneratedCard {
  // bunq cards funcionan sobre la red Mastercard (rango 51–55).
  let body = String(51 + randomInt(0, 5));
  while (body.length < 15) body += String(randomInt(0, 10));
  const number = body + String(luhnCheckDigit(body));

  const now = new Date();
  const expYear = (now.getFullYear() + 4) % 100;
  const expMonth = String(1 + randomInt(0, 12)).padStart(2, "0");
  const expiry = `${expMonth}/${String(expYear).padStart(2, "0")}`;

  const cvv = String(randomInt(0, 1000)).padStart(3, "0");

  return {
    brand: "bunq",
    number,
    holder: holder.trim().toUpperCase(),
    expiry,
    cvv,
  };
}

import { randomInt } from "node:crypto";

// Шестизначний код підтвердження, наприклад "048213"
export function generateVerificationCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}
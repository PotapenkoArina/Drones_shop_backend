//імпортуємо генерацію рандомних чисел
import { randomInt } from "node:crypto";

// Шестизначний код підтвердження, наприклад "048213"
export function generateVerificationCode(): string {
  //генеруємо число від 0 дл 999999 і доповнюємо нулями зліва до 6 символів
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}
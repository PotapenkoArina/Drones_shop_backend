// підключаємо сутності NewPendingRegistration, PendingRegistration
import type { NewPendingRegistration, PendingRegistration } from "./entity.js";

// створюємо інтерфейс та описуємо роботу із записами реєстрації 
export interface PendingRegistrationRepository {
  // зберігає новий запит на реєстрацію,або перезаписує запи, якщо користувач вже намагався зареєструватися з цією поштою
  replace(data: NewPendingRegistration): Promise<PendingRegistration>;
  // шукає в бд запит за імейлом, коли користувач вводить надісланий код(повертає знайдений запит або null якщо таку пошту не знайдено)
  getByEmail(email: string): Promise<PendingRegistration | null>;
  // оновлює код для підтвердження пошти якщо термін дії старого коду закінчився
  renew(id: number, codeHash: string, expiresAt: Date): Promise<void>;
  // оновлює лічільник спроб коли користувач ввів невірний код 
  addAttempt(id: number, attempts: number): Promise<void>;
  // видаляє запис користувача з бд по id(коли користувач успішно зареєструвався створюється основний запис у таблиці User )
  deleteById(id: number): Promise<void>;
}
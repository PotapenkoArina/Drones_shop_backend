import { z } from "zod";

// прибираємо пробіли, переводимо в нижній реєстр і перевіряємо формат email
const email = z.string().trim().toLowerCase().email();

// схема для входу або реєстрації
export const authCredentialSchema = z.object({
  email,
  password: z.string().min(8).max(128),
});

// схема для підтвердження пошти 
export const verifyEmailSchema = z.object({
  email,
  code: z.string().regex(/^\d{6}$/, "Code must be 6 digits"),
});

// схема для повторної відправки коду підтвердження
export const resendVerificationSchema = z.object({ email });

// тип тіла запиту, автоматично виведений із authCredentialSchema
export type AuthCredentialRequest = z.infer<typeof authCredentialSchema>;
import type { Request, Response } from "express";
import type { AuthService } from "../../services/auth/auth.types.js";
import { UnauthorizedError } from "../../shared/errors.js";
import {
clearAuthCookies,
readRefreshToken,
setAuthCookies,
} from "../cookies/auth-cookies.js";
import {
authCredentialSchema,
resendVerificationSchema,
verifyEmailSchema,
} from "../dto/auth/requests.js";

// тип обробника HTTP запиту в Express
type Handler = (req: Request, res: Response) => Promise<void>;

// інтерфейс усіх хендлерів для маршрутів авторизації
export interface AuthHandlers {
register: Handler;
verifyEmail: Handler;
resendVerification: Handler;
login: Handler;
refresh: Handler;
me: Handler;
logout: Handler;
}

// створює набір хендлерів авторизації на основі AuthService
export function createAuthHandlers(service: AuthService): AuthHandlers {
return {
// валідує дані і відправляє код на пошту
async register(req, res) {
const input = authCredentialSchema.parse(req.body);
await service.register(input);
res.status(202).json({ message: "Verification email sent" });
},

// підтвердження пошти за кодом
async verifyEmail(req, res) {
  const input = verifyEmailSchema.parse(req.body);
  const result = await service.verifyEmail(input);
  setAuthCookies(res, result);
  res.status(201).json({ user: result.user });
},

// повторна відправка коду підтвердження на email
async resendVerification(req, res) {
  const { email } = resendVerificationSchema.parse(req.body);
  await service.resendVerification(email);
  res.status(200).json({ message: "Verification email sent" });
},

// вхід у акаунт 
async login(req, res) {
  const input = authCredentialSchema.parse(req.body);
  const result = await service.login(input);
  setAuthCookies(res, result);
  res.status(200).json({ user: result.user });
},

// оновлення токенів за refreshToken з cookie
async refresh(req, res) {
  const token = readRefreshToken(req);
  // якщо refresh токена немає в cookie забороняє доступ
  if (!token) throw new UnauthorizedError("Refresh token missing");
  const tokens = await service.refresh(token);
  // оновлюємо аксес і рефреш токени в cookie
  setAuthCookies(res, tokens);
  res.status(200).json({ message: "Tokens updated" });
},

// повертає дані поточного авторизованого користувача
async me(_req, res) {
  // userId заздалегідь записує middleware перевірки авторизації
  const userId: number = res.locals.userId;
  const user = await service.me(userId);
  res.status(200).json(user);
},

// вихід з акаунту
async logout(req, res) {
  await service.logout(readRefreshToken(req));
  clearAuthCookies(res);
  res.status(200).json({ message: "Logout successfully" });
},
};
}
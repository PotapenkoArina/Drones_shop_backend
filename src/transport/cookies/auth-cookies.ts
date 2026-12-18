import type { CookieOptions, Request, Response } from "express";
import { config } from "../../config.js";
import type { AuthTokens } from "../../services/auth/auth.types.js";

const ACCESS_COOKIE = "accessToken";
const REFRESH_COOKIE = "refreshToken";

const baseOptions: CookieOptions = {
  // забороняє доступ до cookie через JS у браузері 
  httpOnly: true,
  // обмежує відправку cookie при міжсайтових запитах
  sameSite: "lax",
  // у продакшені передаємо cookie лише по HTTPS
  secure: process.env.NODE_ENV === "production",
  // cookie доступні на всіх шляхах сайту
  path: "/",
};

// записує access і refresh токени в cookie відповіді
export function setAuthCookies(res: Response, tokens: AuthTokens): void {
  // ставимо accessToken з його терміном життя
  res.cookie(ACCESS_COOKIE, tokens.accessToken, {
    ...baseOptions,
    maxAge: config.jwt.accessTtlMs,
  });
  // ставимо refreshToken з терміном часом життя
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...baseOptions,
    maxAge: config.jwt.refreshTtlMs,
  });
}

// видаляє auth-cookie 
export function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE, baseOptions);
  res.clearCookie(REFRESH_COOKIE, baseOptions);
}

// дістає accessToken із запиту якщо він є і це рядок
export function readAccessToken(req: Request): string | undefined {
  const token = req.cookies?.[ACCESS_COOKIE];
  return typeof token === "string" ? token : undefined;
}

// дістає refreshToken із запиту якщо він є і це рядок
export function readRefreshToken(req: Request): string | undefined {
  const token = req.cookies?.[REFRESH_COOKIE];
  return typeof token === "string" ? token : undefined;
}
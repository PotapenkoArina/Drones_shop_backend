import type { CookieOptions, Request, Response } from "express";
import { config } from "../../config.js";
import type { AuthTokens } from "../../services/auth/auth.types.js";

const ACCESS_COOKIE = "accessToken";
const REFRESH_COOKIE = "refreshToken";

const baseOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function setAuthCookies(res: Response, tokens: AuthTokens): void {
  res.cookie(ACCESS_COOKIE, tokens.accessToken, {
    ...baseOptions,
    maxAge: config.jwt.accessTtlMs,
  });
  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...baseOptions,
    maxAge: config.jwt.refreshTtlMs,
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE, baseOptions);
  res.clearCookie(REFRESH_COOKIE, baseOptions);
}

export function readAccessToken(req: Request): string | undefined {
  const token = req.cookies?.[ACCESS_COOKIE];
  return typeof token === "string" ? token : undefined;
}

export function readRefreshToken(req: Request): string | undefined {
  const token = req.cookies?.[REFRESH_COOKIE];
  return typeof token === "string" ? token : undefined;
}
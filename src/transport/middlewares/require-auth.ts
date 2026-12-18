import type { RequestHandler } from "express";
import type { TokenService } from "../../services/auth/auth.types.js";
import { UnauthorizedError } from "../../shared/errors.js";
import { readAccessToken } from "../cookies/auth-cookies.js";

// створює middleware, який перевіряє access токен і пропускає лише авторизованих користувачів
export function createRequireAuth(tokens: TokenService): RequestHandler {
  return (req, res, next) => {
    // дістаємо accessToken із cookie запиту
    const token = readAccessToken(req);
    // якщо токена немає відхиляє запит
    if (!token) throw new UnauthorizedError("Access token missing");
    // перевіряємо токен і зберігаємо id користувача в res.locals для наступних хендлерів
    res.locals.userId = tokens.verifyAccess(token);
    next();
  };
}
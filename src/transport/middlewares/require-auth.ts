import type { RequestHandler } from "express";
import type { TokenService } from "../../services/auth/auth.types.js";
import { UnauthorizedError } from "../../shared/errors.js";
import { readAccessToken } from "../cookies/auth-cookies.js";

export function createRequireAuth(tokens: TokenService): RequestHandler {
  return (req, res, next) => {
    const token = readAccessToken(req);
    if (!token) throw new UnauthorizedError("Access token missing");
    res.locals.userId = tokens.verifyAccess(token);
    next();
  };
}
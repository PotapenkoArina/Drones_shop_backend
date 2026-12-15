import type { Request, Response } from "express";
import type { AuthService } from "../../services/auth/auth.types.js";
import { UnauthorizedError } from "../../shared/errors.js";
import {
  clearAuthCookies,
  readRefreshToken,
  setAuthCookies,
} from "../cookies/auth-cookies.js";
import { authCredentialSchema } from "../dto/auth/requests.js";

type Handler = (req: Request, res: Response) => Promise<void>;

export interface AuthHandlers {
  register: Handler;
  login: Handler;
  refresh: Handler;
  me: Handler;
  logout: Handler;
}

export function createAuthHandlers(service: AuthService): AuthHandlers {
  return {
    async register(req, res) {
      const input = authCredentialSchema.parse(req.body);
      const result = await service.register(input);
      setAuthCookies(res, result);
      res.status(201).json({ user: result.user });
    },

    async login(req, res) {
      const input = authCredentialSchema.parse(req.body);
      const result = await service.login(input);
      setAuthCookies(res, result);
      res.status(200).json({ user: result.user });
    },

    async refresh(req, res) {
      const token = readRefreshToken(req);
      if (!token) throw new UnauthorizedError("Refresh token missing");
      const tokens = await service.refresh(token);
      setAuthCookies(res, tokens);
      res.status(200).json({ message: "Tokens updated" });
    },

    async me(_req, res) {
      const userId: number = res.locals.userId;
      const user = await service.me(userId);
      res.status(200).json(user);
    },

    async logout(req, res) {
      await service.logout(readRefreshToken(req));
      clearAuthCookies(res);
      res.status(200).json({ message: "Logout successfully" });
    },
  };
}
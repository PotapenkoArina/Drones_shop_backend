import { read } from "node:fs";
import type { Request, Response } from "express";
import type {
	AuthService,
	AuthTokens,
} from "../../services/auth/auth.types.js";
import {
	clearAuthCookies,
	readRefreshToken,
	setAuthCookies,
} from "../cookies/auth-cookies.js";
import type { AuthCredentialRequest } from "../dto/auth/requests.js";

export interface AuthHandlers {
	register(
		req: Request<{}, {}, AuthCredentialRequest>,
		res: Response,
	): Promise<void>;
	login(
		req: Request<{}, {}, AuthCredentialRequest>,
		res: Response,
	): Promise<void>;
	refresh(req: Request, res: Response): Promise<void>;
	me(req: Request, res: Response): Promise<void>;
	logout(req: Request, res: Response): Promise<void>;
}

export function createAuthHandlers(service: AuthService): AuthHandlers {
	return {
		
		async register(req, res) {
			const { email, password } = req.body;
			const user = await service.register({ email, password });
			res.status(201).json(user);
		},

		async login(req, res) {
			const { email, password } = req.body;
			const result = await service.login({ email, password });
			setAuthCookies(res, result);
			res.status(200).json({ user: result.user });
		},

		async refresh(req, res) {
			// Змінено отримання refresh-токена:
			// замість прямого звернення до req.cookies використовується функція readRefreshToken().
			const token = readRefreshToken(req);

			if (typeof token !== "string") {
				res.status(401).json({ message: "Unauthorized" });
				return;
			}
			const tokens = await service.refresh(token);
			setAuthCookies(res, tokens);
			res.status(200).json({ message: "Tokens updated" });
		},

		async me(req, res) {
			const userId: number = res.locals.userId;
			const user = await service.me(userId);
			res.status(200).json(user);
		},
		
		async logout(req, res) {
			// Змінено отримання refresh-токена:
			// замість прямого звернення до req.cookies використовується функція readRefreshToken().
			const token = readRefreshToken(req);

			await service.logout(typeof token === "string" ? token : undefined);

			// Змінено видалення cookies:
			// замість окремого видалення access- і refresh-токенів
			// використовується функція clearAuthCookies().
			clearAuthCookies(res);

			res.status(200).json({ message: "Logout successfully" });
		}
	}
}
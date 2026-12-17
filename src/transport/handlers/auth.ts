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

type Handler = (req: Request, res: Response) => Promise<void>;

export interface AuthHandlers {
	register: Handler;
	verifyEmail: Handler;
	resendVerification: Handler;
	login: Handler;
	refresh: Handler;
	me: Handler;
	logout: Handler;
}

export function createAuthHandlers(service: AuthService): AuthHandlers {
	return {
		async register(req, res) {
			const input = authCredentialSchema.parse(req.body);
			await service.register(input);
			res.status(202).json({ message: "Verification email sent" });
		},

		  async verifyEmail(req, res) {
        const input = verifyEmailSchema.parse(req.body);
        const result = await service.verifyEmail(input);
        setAuthCookies(res, result);
        res.status(201).json({ user: result.user });
    },

		async resendVerification(req, res) {
			const { email } = resendVerificationSchema.parse(req.body);
			await service.resendVerification(email);
			res.status(200).json({ message: "Verification email sent" });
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

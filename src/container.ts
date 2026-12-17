import type { Config } from "./config.js";
import { createPasswordHasher } from "./lib/password.js";
import { createTokenService } from "./lib/token.js";
import { createDb } from "./prisma/db.js";
import { createPendingRegistrationRepository } from "./repositories/pending-registration.js";
import { createRefreshSessionRepository } from "./repositories/refresh-session.js";
import { createUserRepository } from "./repositories/user.js";
import { createAuthService } from "./services/auth/auth.js";
import { createMailService } from "./services/mail/mail.js";
import { createAuthHandlers } from "./transport/handlers/auth.js";
import { createRequireAuth } from "./transport/middlewares/require-auth.js";
import { createAuthRouter } from "./transport/routes/auth.js";

// Збирає залежності: db -> repository -> service -> handlers -> routers
export function createContainer(config: Config) {
	const db = createDb(config.databaseUrl);
	const users = createUserRepository(db);
	const sessions = createRefreshSessionRepository(db);
	const pending = createPendingRegistrationRepository(db);
	const passwords = createPasswordHasher(config.passwordPepper);
	const tokens = createTokenService(config.jwt);
	const mail = createMailService(config.mail);
	const auth = createAuthService({
		users,
		sessions,
		pending,
		passwords,
		tokens,
		mail,
		refreshTtlMs: config.jwt.refreshTtlMs,
		verifyTtlMs: config.jwt.verifyTtlMs,
	});
	const requireAuth = createRequireAuth(tokens);

	// Якщо у вас у container.ts є частина для product, залиште її як є
	const authRouter = createAuthRouter(createAuthHandlers(auth), requireAuth);

	return {
		routers: {
			auth: authRouter,
		},
	};
}

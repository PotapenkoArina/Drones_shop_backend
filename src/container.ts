import type { Config } from "./config.js";
import { createPasswordHasher } from "./lib/password.js";
import { createTokenService } from "./lib/token.js";
import { createDb } from "./prisma/db.js";
import { createRefreshSessionRepository } from "./repositories/refresh-session.js";
import { createUserRepository } from "./repositories/user.js";
import { createAuthService } from "./services/auth/auth.js";
import { createAuthHandlers } from "./transport/handlers/auth.js";
import { createRequireAuth } from "./transport/middlewares/require-auth.js";
import { createAuthRouter } from "./transport/routes/auth.js";

export function createContainer(config: Config) {
  const db = createDb(config.databaseUrl);
  const users = createUserRepository(db);
  const sessions = createRefreshSessionRepository(db);
  const passwords = createPasswordHasher(config.passwordPepper);
  const tokens = createTokenService(config.jwt);
  const auth = createAuthService({
    users,
    sessions,
    passwords,
    tokens,
    refreshTtlMs: config.jwt.refreshTtlMs,
  });
  const requireAuth = createRequireAuth(tokens);

  const authRouter = createAuthRouter(createAuthHandlers(auth), requireAuth);

  return {
    routers: {
      auth: authRouter,
    },
  };
}
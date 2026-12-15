import { ConflictError, NotFoundError, UnauthorizedError,} from "../../shared/errors.js";
import type { AuthService, AuthServiceDeps, AuthTokens } from "./auth.types.js";

export function createAuthService({
  users,
  sessions,
  passwords,
  tokens,
  refreshTtlMs,
}: AuthServiceDeps): AuthService {
  const normalize = (email: string) => email.trim().toLowerCase();


  async function openSession(userId: number): Promise<AuthTokens> {
    const refreshToken = tokens.signRefresh(userId);
    await sessions.create({
      userId,
      tokenHash: tokens.hash(refreshToken),
      expiresAt: new Date(Date.now() + refreshTtlMs),
    });
    return { accessToken: tokens.signAccess(userId), refreshToken };
  }

  return {
    async register(input) {
      const email = normalize(input.email);
      if (await users.getByEmail(email)) {
        throw new ConflictError("Email already registered");
      }
      const passwordHash = await passwords.hash(input.password);
      const user = await users.createUser({ email, passwordHash });
      const authTokens = await openSession(user.id);
      return { user: { id: user.id, email: user.email }, ...authTokens };
    },

    async login(input) {
      const email = normalize(input.email);
      const user = await users.getByEmail(email);
      if (!user || !(await passwords.verify(user.passwordHash, input.password))) {
        throw new UnauthorizedError("Invalid email or password");
      }
      const authTokens = await openSession(user.id);
      return { user: { id: user.id, email: user.email }, ...authTokens };
    },

    async refresh(refreshToken) {
      const userId = tokens.verifyRefresh(refreshToken);
      const oldHash = tokens.hash(refreshToken);
      const session = await sessions.getByHash(oldHash);
      if (!session || session.userId !== userId || session.expiresAt <= new Date()) {
        throw new UnauthorizedError("Invalid session");
      }
      const user = await users.getById(userId);
      if (!user) throw new NotFoundError("User not found");

      const newRefreshToken = tokens.signRefresh(userId);
      const rotated = await sessions.rotate(
        oldHash,
        tokens.hash(newRefreshToken),
        new Date(Date.now() + refreshTtlMs),
      );
      if (!rotated) throw new UnauthorizedError("Invalid session");

      return { accessToken: tokens.signAccess(userId), refreshToken: newRefreshToken };
    },

    async me(userId) {
      const user = await users.getById(userId);
      if (!user) throw new NotFoundError("User not found");
      return { id: user.id, email: user.email };
    },

    async logout(refreshToken) {
      if (!refreshToken) return;
      await sessions.deletedByHash(tokens.hash(refreshToken));
    },
  };
}
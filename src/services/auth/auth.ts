import { generateVerificationCode } from "../../lib/code.js";
import {
  ConflictError,
  InvalidDataError,
  NotFoundError,
  UnauthorizedError,
} from "../../shared/errors.js";
import type { AuthService, AuthServiceDeps, AuthTokens } from "./auth.types.js";

// Скільки разів можна помилитися у коді, перш ніж заявка видаляється
const MAX_CODE_ATTEMPTS = 5;

export function createAuthService({
  users,
  sessions,
  pending,
  passwords,
  tokens,
  mail,
  refreshTtlMs,
  verifyTtlMs,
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
    // Користувач у User НЕ створюється: дані чекають підтвердження email
    async register(input) {
      const email = normalize(input.email);
      if (await users.getByEmail(email)) {
        throw new ConflictError("Email already registered");
      }
      const passwordHash = await passwords.hash(input.password);
      const code = generateVerificationCode();
      await pending.replace({
        email,
        passwordHash,
        codeHash: tokens.hash(code),
        expiresAt: new Date(Date.now() + verifyTtlMs),
      });
      await mail.sendVerification(email, code);
    },

    async verifyEmail(input) {
      const email = normalize(input.email);
      const record = await pending.getByEmail(email);
      if (!record || record.expiresAt <= new Date()) {
        throw new InvalidDataError("Code is invalid or expired");
      }
      if (record.attempts >= MAX_CODE_ATTEMPTS) {
        await pending.deleteById(record.id);
        throw new InvalidDataError("Too many attempts, please register again");
      }
      if (tokens.hash(input.code) !== record.codeHash) {
        await pending.addAttempt(record.id, record.attempts + 1);
        throw new InvalidDataError("Code is invalid or expired");
      }
      if (await users.getByEmail(email)) {
        await pending.deleteById(record.id);
        throw new ConflictError("Email already registered");
      }
      const user = await users.createUser({
        email: record.email,
        passwordHash: record.passwordHash,
      });
      await pending.deleteById(record.id);
      const authTokens = await openSession(user.id);
      return { user: { id: user.id, email: user.email }, ...authTokens };
    },

    async resendVerification(emailInput) {
      const email = normalize(emailInput);
      if (await users.getByEmail(email)) {
        throw new ConflictError("Email already registered");
      }
      const record = await pending.getByEmail(email);
      if (!record) throw new NotFoundError("No pending registration for this email");
      const code = generateVerificationCode();
      await pending.renew(
        record.id,
        tokens.hash(code),
        new Date(Date.now() + verifyTtlMs),
      );
      await mail.sendVerification(email, code);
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
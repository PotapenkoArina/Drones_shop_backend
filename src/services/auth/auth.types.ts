import type { PendingRegistrationRepository } from "../../domain/pending-registration/repository.js";
import type { RefreshSessionRepository } from "../../domain/refresh-session/repository.js";
import type { PublicUser } from "../../domain/user/entity.js";
import type { UserRepository } from "../../domain/user/repository.js";
import type { MailService } from "../mail/mail.types.js";

export interface AuthInput {
  email: string;
  password: string;
}

//
export interface VerifyEmailInput {
  email: string;
  code: string;
}

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(hash: string, password: string): Promise<boolean>;
}

export interface TokenService {
  signAccess(userId: number): string;
  signRefresh(userId: number): string;
  verifyAccess(token: string): number;
  verifyRefresh(token: string): number;
  hash(token: string): string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

//
export interface AuthServiceDeps {
  users: UserRepository;
  sessions: RefreshSessionRepository;
  pending: PendingRegistrationRepository;
  passwords: PasswordHasher;
  tokens: TokenService;
  mail: MailService;
  refreshTtlMs: number;
  verifyTtlMs: number;
}

export interface AuthService {
  register(input: AuthInput): Promise<void>;
  verifyEmail(input: VerifyEmailInput): Promise<{ user: PublicUser } & AuthTokens>;
  resendVerification(email: string): Promise<void>;
  login(input: AuthInput): Promise<{ user: PublicUser } & AuthTokens>;
  refresh(refreshToken: string): Promise<AuthTokens>;
  me(userId: number): Promise<PublicUser>;
  logout(refreshToken?: string): Promise<void>;
}
import "dotenv/config";

// Допоміжна функція: перевіряє, що змінна оточення існує
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not defined`);
  }
  return value;
}

// Перевіряє, що значення є додатним цілим числом
function positiveInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") {
    return fallback;
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return value;
}

export const config = {
  port: positiveInt("PORT", 8000),
  crossOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  databaseUrl: required("DATABASE_URL"),
  passwordPepper: Buffer.from(required("PASSWORD_PEPPER")),
  jwt: {
    accessSecret: required("JWT_ACCESS_SECRET"),
    refreshSecret: required("JWT_REFRESH_SECRET"),
    accessTtlMs: positiveInt("TOKEN_ACCESS_TIME", 15 * 60 * 1000),
    refreshTtlMs: positiveInt("TOKEN_REFRESH_TIME", 7 * 24 * 60 * 60 * 1000),
    // термін дії коду підтвердження email (30 хвилин)
    verifyTtlMs: positiveInt("TOKEN_VERIFY_TIME", 30 * 60 * 1000),
  },
  mail: {
    host: required("MAIL_HOST"),
    port: positiveInt("MAIL_PORT", 587),
    user: required("MAIL_USER"),
    pass: required("MAIL_PASS"),
    from: required("MAIL_FROM"),
  },
} as const;

export type Config = typeof config;
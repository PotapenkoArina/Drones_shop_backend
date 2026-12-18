//імпортуємо модулі для створення хешів та генерації UUID(унікайльний айди для токенів)
import { createHash, randomUUID } from "node:crypto";
//імпортуємо бібліотеку для роботи з JWT токенами
import jwt from "jsonwebtoken";
//підключаємо тип сервісу токенів
import type { TokenService } from "../services/auth/auth.types.js";
//імпортуємо помилку для випадків коли токен недійсний або користувач не авторизований
import { UnauthorizedError } from "../shared/errors.js";

//визначаємо, що токени можуть бути або "access" або "refresh"
type TokenKind = "access" | "refresh";

//створюємо інтерфейс для створення сервісу токенів
export interface TokenServiceOptions {
  accessSecret: string;
  refreshSecret: string;
  accessTtlMs: number;
  refreshTtlMs: number;
}

//створюємо сервіс для підпису, перевірки та хешування токенів
export function createTokenService(options: TokenServiceOptions): TokenService {
  //функція для стіорення підписаного JWT токена
  function sign(userId: number, type: TokenKind, secret: string, ttlMs: number) {
    return jwt.sign({ type }, secret, {
      algorithm: "HS256",
      subject: String(userId),
      expiresIn: Math.floor(ttlMs / 1000),
      jwtid: randomUUID(),
    });
  }

  //створюємо функцію для перевірки токена та діставання конкретного userId
  function verify(token: string, type: TokenKind, secret: string): number {
    try {
      const data = jwt.verify(token, secret, { algorithms: ["HS256"] });
      //перевіряємо, що payload це обʼєкт, тип токена совпадає і є sub у вигляді рядка
      if (typeof data === "string" || data.type !== type || typeof data.sub !== "string") {
        throw new Error();
      }
      //перевіряємо чи sub можна перетворити на ціле число і чи воно більше нуля
      const userId = Number(data.sub);
      if (!Number.isSafeInteger(userId) || userId <= 0) throw new Error();
      return userId;
    } catch {
      //кидаємо помилку, якщо токен не пройшов перевірку
      throw new UnauthorizedError(`Invalid ${type} token`);
    }
  }

  return {
    //підписує access токен для конкретного користувача
    signAccess: (id) => sign(id, "access", options.accessSecret, options.accessTtlMs),
    //підписує refresh токен для конкретного користувача
    signRefresh: (id) => sign(id, "refresh", options.refreshSecret, options.refreshTtlMs),
    //перевіряє access токен і повертає userId 
    verifyAccess: (token) => verify(token, "access", options.accessSecret),
    //перевіряє refresh токен і повертає userId
    verifyRefresh: (token) => verify(token, "refresh", options.refreshSecret),
    //створює хеш від токена для збереження у базі даних
    hash: (token) => createHash("sha256").update(token).digest("hex"),
  };
}
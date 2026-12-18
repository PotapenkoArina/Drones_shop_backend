import { generateVerificationCode } from "../../lib/code.js";
import {
  ConflictError,
  InvalidDataError,
  NotFoundError,
  UnauthorizedError,
} from "../../shared/errors.js";
import type { AuthService, AuthServiceDeps, AuthTokens } from "./auth.types.js";

// скільки разів можна помилитися у коді, перш ніж заявка видаляється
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
  // прибирає пробіли та робить email нижнім регістром
  const normalize = (email: string) => email.trim().toLowerCase();
  // створює refresh-сесію в базі даних і повертає accessToken та refreshToken  
  async function openSession(userId: number): Promise<AuthTokens> {
    // генеруємо новий refresh токен для користувача
    const refreshToken = tokens.signRefresh(userId);
    // зберігаємо хеш refreshтокена та час його дії в таблицю 
    await sessions.create({
      userId,
      tokenHash: tokens.hash(refreshToken),
      expiresAt: new Date(Date.now() + refreshTtlMs),
    });
    // створюємо access токен і повертаємо обидва токени
    return { accessToken: tokens.signAccess(userId), refreshToken };
  }

  return {
    // користувач у User не створюється, дані чекають підтвердження email(зберігаємо запит в  таблицю і відправляємо код на пошту)
    async register(input) {
      const email = normalize(input.email);
      // перевіряємо чи немає вже зареєстрованого користувача з таким email в таблиці User
      if (await users.getByEmail(email)) {
        throw new ConflictError("Email already registered");
      }
      // хешуємо пароль
      const passwordHash = await passwords.hash(input.password);
      // генеруємо код підтвердження
      const code = generateVerificationCode();
      // записуємо або перезаписуємо азпит в таблицю PendingRegistration з хешем коду та тривалістю його життя
      await pending.replace({
        email,
        passwordHash,
        codeHash: tokens.hash(code),
        expiresAt: new Date(Date.now() + verifyTtlMs),
      });
      // відправляємо лист із кодом підтвердження на імейл користувача
      await mail.sendVerification(email, code);
    },
// перевіряємо код з пошти, створюємо користувача в User і відкриваємо сесію
    async verifyEmail(input) {
      const email = normalize(input.email);
      // шукаємо тимчасовий запит на реєстрацію по імейлу
      const record = await pending.getByEmail(email);
      // якщо заявки немає або час дії коду вже вийшов виводиться помилка
      if (!record || record.expiresAt <= new Date()) {
        throw new InvalidDataError("Code is invalid or expired");
      }
      // якщо кількість невдалих спроб досягла ліміту видаляється запит з бд
      if (record.attempts >= MAX_CODE_ATTEMPTS) {
        await pending.deleteById(record.id);
        throw new InvalidDataError("Too many attempts, please register again");
      }
      // хешуємо введений користувачем код і перевіряємо з хешем у бд (якщо не збігається додаємо 1 спробу)
      if (tokens.hash(input.code) !== record.codeHash) {
        await pending.addAttempt(record.id, record.attempts + 1);
        throw new InvalidDataError("Code is invalid or expired");
      }
      // перевіряємо чи не з'явився користувач із таким email в таблиці User
      if (await users.getByEmail(email)) {
        await pending.deleteById(record.id);
        throw new ConflictError("Email already registered");
      }
      // створюємо користувача в таблиці User
      const user = await users.createUser({
        email: record.email,
        passwordHash: record.passwordHash,
      });
      // видаляємо вже використаний запит з таблиці PendingRegistration
      await pending.deleteById(record.id);
      // створюємо нову сесію та отримуємо access,refresh токени
      const authTokens = await openSession(user.id);
      // повертаємо дані створеного користувача разом із токенами
      return { user: { id: user.id, email: user.email }, ...authTokens };
    },
// повторна відправка коду підтвердження якщо старий не дійшов або час коду вийшов
    async resendVerification(emailInput) {
      const email = normalize(emailInput);
      // перевіряємо чи користувач вже не зареєстрований в таблиці User
      if (await users.getByEmail(email)) {
        throw new ConflictError("Email already registered");
      }
      // шукаємо існуючий запит в PendingRegistration
      const record = await pending.getByEmail(email);
      if (!record) throw new NotFoundError("No pending registration for this email");
      // генеруємо новий код підтвердження
      const code = generateVerificationCode();
      // оновлює в бд хеш коду, термін його дії та скидає спроби на 0
      await pending.renew(
        record.id,
        tokens.hash(code),
        new Date(Date.now() + verifyTtlMs),
      );
      // відправляє лист із новим кодом на пошту
      await mail.sendVerification(email, code);
    },
// вхід в акаунт за email та паролем
    async login(input) {
      const email = normalize(input.email);
      // шукаємо користувача в таблиці User за email
      const user = await users.getByEmail(email);
      // якщо користувача не знайдено або пароль не правильний виводиться помилка авторизації
      if (!user || !(await passwords.verify(user.passwordHash, input.password))) {
        throw new UnauthorizedError("Invalid email or password");
      }
      // створює нову сесію, генерує токени для користувача
      const authTokens = await openSession(user.id);
      // повертаємо дані користувача та токени
      return { user: { id: user.id, email: user.email }, ...authTokens };
    },
// оновлення токенів за допомогою старого refresh токена
    async refresh(refreshToken) {
      // перевіряємо підпис refresh токена і беремо з нього id користувача
      const userId = tokens.verifyRefresh(refreshToken);
      // отримуємо хеш від refresh-токена, щоб знайти сесію в БД
      const oldHash = tokens.hash(refreshToken);
      // шукає активну сесію за цим хешем у таблиці RefreshSessions
      const session = await sessions.getByHash(oldHash);
// перевіряємо чи існує сесія, чи збігається id користувача в сесії та в токені і чи не вийшов її термін дії
      if (!session || session.userId !== userId || session.expiresAt <= new Date()) {
        throw new UnauthorizedError("Invalid session");
      }
      // перевіряє чи існує сам користувач у таблиці User
      const user = await users.getById(userId);
      if (!user) throw new NotFoundError("User not found");
      // генеруємо новий refresh-токен
      const newRefreshToken = tokens.signRefresh(userId);
      // замінюємо старий хеш токена на новий у бд
      const rotated = await sessions.rotate(
        oldHash,
        tokens.hash(newRefreshToken),
        new Date(Date.now() + refreshTtlMs),
      );
      // якщо замінити не вдалося виводиться помилка
      if (!rotated) throw new UnauthorizedError("Invalid session");

      return { accessToken: tokens.signAccess(userId), refreshToken: newRefreshToken };
    },
    // отримання даних профілю користувача
    async me(userId) {
      // шукаємо користувача в таблиці по id
      const user = await users.getById(userId);
      // якщо користувача не знайдено виводиться помилка
      if (!user) throw new NotFoundError("User not found");

      return { id: user.id, email: user.email };
    },
// вихід з акаунта
    async logout(refreshToken) {
      // якщо токен не передано завершуємо функцію
      if (!refreshToken) return;
      // видаляє сесію з бази даних за токеном
      await sessions.deletedByHash(tokens.hash(refreshToken));
    },
  };
}
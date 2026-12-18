import type { PendingRegistrationRepository } from "../domain/pending-registration/repository.js";
import type { Database } from "../prisma/db.js";
// фуекція для роботи з таблицею PendingRegistration у бд
export function createPendingRegistrationRepository(
  db: Database,
): PendingRegistrationRepository {
  // шлях до таблиці реєстрації 
  const pending = db.orm.public.PendingRegistration;

  return {
    // повторна реєстрація на той самий email замінює стару заявку
    async replace(data) {
      // знаходить у таблиці усі записи де імейл збігається з email: data.email та видаляє їх
      await pending.where({ email: data.email }).deleteAndCount();
      // створює новий рядок у таблиці з переданими даними 
      return pending.create({ ...data, attempts: 0 });
    },
    // шукає у таблиці записи по колонці email і повертає перший знайдений рядок 
    getByEmail: (email) => pending.first({ email }),
    // знаходить рядок по id і перезаписує в ньому id, codeHash, expiresAt
    async renew(id, codeHash, expiresAt) {
      await pending.where({ id }).updateAndCount({ codeHash, expiresAt, attempts: 0 });
    },
    // знаходить рядок по id і перезаписує в ньому attempts
    async addAttempt(id, attempts) {
      await pending.where({ id }).updateAndCount({ attempts });
    },
    // знаходить рядок по id і повністю видаляє його з бд
    async deleteById(id) {
      await pending.where({ id }).deleteAndCount();
    },
  };
}
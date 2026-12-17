import type { PendingRegistrationRepository } from "../domain/pending-registration/repository.js";
import type { Database } from "../prisma/db.js";

export function createPendingRegistrationRepository(
  db: Database,
): PendingRegistrationRepository {
  const pending = db.orm.public.PendingRegistration;

  return {
    // повторна реєстрація на той самий email замінює стару заявку
    async replace(data) {
      await pending.where({ email: data.email }).deleteAndCount();
      return pending.create({ ...data, attempts: 0 });
    },
    getByEmail: (email) => pending.first({ email }),
    // новий код: скидаємо лічильник спроб
    async renew(id, codeHash, expiresAt) {
      await pending.where({ id }).updateAndCount({ codeHash, expiresAt, attempts: 0 });
    },
    async addAttempt(id, attempts) {
      await pending.where({ id }).updateAndCount({ attempts });
    },
    async deleteById(id) {
      await pending.where({ id }).deleteAndCount();
    },
  };
}
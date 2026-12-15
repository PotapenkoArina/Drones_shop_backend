import type { RefreshSessionRepository } from "../domain/refresh-session/repository.js";
import type { Database } from "../prisma/db.js";

export function createRefreshSessionRepository(db: Database): RefreshSessionRepository {
  const sessions = db.orm.public.RefreshSessions;

  return {
    create: (data) => sessions.create(data),
    getByHash: (tokenHash) => sessions.first({ tokenHash }),
    async rotate(oldHash, newHash, expiresAt) {
      const count = await sessions
        .where({ tokenHash: oldHash })
        .updateAndCount({ tokenHash: newHash, expiresAt });
      return count > 0;
    },
    async deletedByHash(tokenHash) {
      await sessions.where({ tokenHash }).deleteAndCount();
    },
  };
}
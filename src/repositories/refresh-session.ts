import type { RefreshSessionRepository } from "../domain/refresh-session/repository.js";
import type { Database } from "../prisma/db.js";

// функція для роботи з RefreshSession у бд
export function createRefreshSessionRepository(
	db: Database,
): RefreshSessionRepository {
	// шлях до таблиці RefreshSessions
	const sessions = db.orm.public.RefreshSessions;

	return {
		// створюємо новий запис сесій 
		create: (data) => sessions.create(data),
		// шукає в бд сесію за хешем
		getByHash: (tokenHash) => sessions.first({ tokenHash }),
		// оновлює старий токен на новий 
		async rotate(oldHash, newHash, expiresAt) {
			const count = await sessions
				.where({ tokenHash: oldHash })
				.updateAndCount({ tokenHash: newHash, expiresAt });
			return count > 0;
		},
		// знаходить сесію за хешем токена і видаляє її 
		async deletedByHash(tokenHash) {
			await sessions.where({ tokenHash }).deleteAndCount();
		},
	};
}

//підключаємо типи RefreshSession та NewRefreshSession
import type { NewRefreshSession, RefreshSession } from "./entity.js";

//створюємо інтерфейс та описуємо роботу з refresh сессіями в бд
export interface RefreshSessionRepository {
	//створюєм нову refresh сессію в бд і повертає її
	create(data: NewRefreshSession): Promise<RefreshSession>;
	//шукає сессію в бд за хешем токена і повертає її або null якщо нічого не знайдено
	getByHash(tokenHash: string): Promise<RefreshSession | null>;
	//оновлює старий хеш токена на новий і змінює дату закінчення дії 
	rotate(oldHash: string, newHash: string, expiresAt: Date): Promise<boolean>;
	//видаляє сессію з бд за хешем токена
	deletedByHash(tokenHash: string): Promise<void>;
}

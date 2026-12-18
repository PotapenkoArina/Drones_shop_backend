//описуємо модель оновлення токена
export interface RefreshSession {
	id: number;
	userId: number;
	tokenHash: string;
	expiresAt: Date;
}
//описуємо модель створення нової resresh сессії
export interface NewRefreshSession {
	userId: number;
	tokenHash: string;
	expiresAt: Date;
}

//RefreshSession - беремо дані з дб для перевірки чи оновлення сессії
//NewRefreshSession - передаємо дані коли створюємо нову сессію
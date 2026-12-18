//описуємо модель користувача в системі
export interface User {
	id: number;
	email: string;
	passwordHash: string;
}
//беремо тільки id та email користувача для публичного використання
export type PublicUser = Pick<User, "id" | "email">;

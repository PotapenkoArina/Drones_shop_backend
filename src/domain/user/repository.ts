//підключаємо тип User
import type { User } from "./entity.ts";

//створюємо тип для створення нового користувача без поля id
export type NewUser = Omit<User, "id">;

//створюємо інтерфейс та описуємо роботу з користувачами в бд
export interface UserRepository {
	//шукає користувача в бд за id або повертає null якщо нічого не знайдено
	getById(id: number): Promise<User | null>;
	//шукає користувача в бд за email або повертає null якщо нічого не знайдено
	getByEmail(email: string): Promise<User | null>;
	//створює нового користувача в бд і повертає його
	createUser(data: NewUser): Promise<User>;
}

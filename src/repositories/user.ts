import type { UserRepository } from "../domain/user/repository.js";
import type { Database } from "../prisma/db.js";

// ф-ція для роботи з таблицею User 
export function createUserRepository(db: Database): UserRepository {
	// шлях до таблиці
	const users = db.orm.public.User;

	return {
		// створює нового користувача в таблиці 
		createUser: (data) => users.create(data),
		// шукаємо користувача в бд за поштою
		getByEmail: (email) => users.first({ email }),
		// шукаємо користувача в бд по id
		getById: (id) => users.first({ id }),
	};
}

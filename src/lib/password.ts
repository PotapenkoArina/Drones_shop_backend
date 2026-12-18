//імпортуємо бібліотеку argon2 для хешування паролів
import argon2 from "argon2";
//підключаємо тип для хешера паролів
import type { PasswordHasher } from "../services/auth/auth.types.js";

//створюємо обʼєкт для роботи з паролями використовуючи секретний ключ pepper
export function createPasswordHasher(pepper: Buffer): PasswordHasher {
	return {
		//хешуємо пароль через argon2 з використанням секретного ключа pepper
		hash: (password) => argon2.hash(password, { secret: pepper }),
		//перевіряємо чи хеш пароля співпадає з переданим паролем
		async verify(hash, password) {
			try {
				return await argon2.verify(hash, password, { secret: pepper });
			} catch {
				return false;
			}
		},
	};
}

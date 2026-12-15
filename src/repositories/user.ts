import type { UserRepository } from "../domain/user/repository.js";
import type { Database } from "../prisma/db.js";

export function createUserRepository(db: Database): UserRepository {
  const users = db.orm.public.User;

  return {
    createUser: (data) => users.create(data),
    getByEmail: (email) => users.first({ email }),
    getById: (id) => users.first({ id }),
  };
}
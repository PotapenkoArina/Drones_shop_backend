import argon2 from "argon2";
import type { PasswordHasher } from "../services/auth/auth.types.js";

export function createPasswordHasher(pepper: Buffer): PasswordHasher {
  return {
    hash: (password) => argon2.hash(password, { secret: pepper }),
    async verify(hash, password) {
      try {
        return await argon2.verify(hash, password, { secret: pepper });
      } catch {
        return false;
      }
    },
  };
}
import type { NewPendingRegistration, PendingRegistration } from "./entity.js";

export interface PendingRegistrationRepository {
  replace(data: NewPendingRegistration): Promise<PendingRegistration>;
  getByEmail(email: string): Promise<PendingRegistration | null>;
  renew(id: number, codeHash: string, expiresAt: Date): Promise<void>;
  addAttempt(id: number, attempts: number): Promise<void>;
  deleteById(id: number): Promise<void>;
}
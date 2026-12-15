import type { NewRefreshSession, RefreshSession } from "./entity.js";

export interface RefreshSessionRepository {
  create(data: NewRefreshSession): Promise<RefreshSession>;
  getByHash(tokenHash: string): Promise<RefreshSession | null>;
  rotate(oldHash: string, newHash: string, expiresAt: Date): Promise<boolean>;
  deletedByHash(tokenHash: string): Promise<void>;
}
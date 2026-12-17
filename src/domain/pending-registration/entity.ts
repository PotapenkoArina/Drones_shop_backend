export interface PendingRegistration {
  id: number;
  email: string;
  passwordHash: string;
  codeHash: string;
  attempts: number;
  expiresAt: Date;
}

export interface NewPendingRegistration {
  email: string;
  passwordHash: string;
  codeHash: string;
  expiresAt: Date;
}
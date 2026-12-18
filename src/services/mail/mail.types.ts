// контракт сервісу для роботи з відправкою листів
export interface MailService {
  // відправляє код підтвердження на email користувача
  sendVerification(to: string, code: string): Promise<void>;
}
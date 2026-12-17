export interface MailService {
  sendVerification(to: string, code: string): Promise<void>;
}
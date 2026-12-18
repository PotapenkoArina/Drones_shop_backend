//Описуємо модель реєстрації зареєстрованого користувача

export interface PendingRegistration {
  id: number;
  email: string;
  passwordHash: string;
  codeHash: string;
  attempts: number;
  expiresAt: Date;
}

// Описуємо модель реєстрації користувача який тільки натиснув кнопку зареєструватись 
export interface NewPendingRegistration {
  email: string;
  passwordHash: string;
  codeHash: string;
  expiresAt: Date;
}

// PendingRegistration - бере дані з бд для перевірки надісланого коду
// NewPendingRegistration - вносить данні нового користувача у бд 
// створюємо вміст листа з кодом підтвердження пошти
export function verificationTemplate(code: string) {
  return {
    subject: "Код підтвердження електронної пошти",
    text: `Ваш код підтвердження: ${code}\nКод діє 30 хвилин.`,
    html: `
      <p>Вітаємо!</p>
      <p>Ваш код підтвердження електронної пошти:</p>
      <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px;">${code}</p>
      <p>Код діє 30 хвилин. Якщо ви не реєструвалися, просто проігноруйте цей лист.</p>
    `,
  };
}
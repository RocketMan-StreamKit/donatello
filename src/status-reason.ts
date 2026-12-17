/** Localized string used in `status.Update({ message })`. */
export type StatusReason = { en: string; ru: string; uk: string };

/**
 * Localized status-bar reasons for the Donatello addon (hover of the status icon).
 * Must never contain tokens, secrets or stack traces.
 */
export const STATUS_REASONS = {
  /** API key does not contain a user id. */
  keyInvalid: {
    en: 'Invalid Donatello API key. Check it in the addon settings',
    ru: 'Неверный API-ключ Donatello. Проверьте его в настройках аддона',
    uk: 'Невірний API-ключ Donatello. Перевірте його в налаштуваннях аддона',
  },
  /** Socket.IO connection could not be established. */
  connectFailed: {
    en: 'Could not connect to Donatello. Check your network; retrying automatically',
    ru: 'Не удалось подключиться к Donatello. Проверьте сеть; повторим автоматически',
    uk: 'Не вдалося підключитися до Donatello. Перевірте мережу; повторимо автоматично',
  },
  /** Socket was closed after a successful connection. */
  closed: {
    en: 'Connection to Donatello was closed. Reconnecting',
    ru: 'Соединение с Donatello закрыто. Переподключение',
    uk: "З'єднання з Donatello закрито. Перепідключення",
  },
} satisfies Record<string, StatusReason>;

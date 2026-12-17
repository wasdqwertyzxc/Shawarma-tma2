export const tg = window.Telegram.WebApp;

/** true — открыто внутри Telegram (есть подписанные данные пользователя). */
export const inTelegram = tg.initData !== '';

/** Мок-пользователь для разработки в обычном браузере (заполняет src/dev/mock.ts). */
export const devMock: { user: { id: number; first_name: string } | null } = { user: null };

export function authHeader(): string | null {
  if (inTelegram) return `tma ${tg.initData}`;
  if (import.meta.env.DEV && devMock.user)
    return `mock ${encodeURIComponent(JSON.stringify(devMock.user))}`;
  return null; // вне Telegram и без мока — не авторизованы
}

export function showAlert(text: string) {
  if (inTelegram) tg.showAlert(text);
  else alert(text);
}

/** Телефон из Telegram — только внутри Telegram 6.9+. */
export const canRequestContact = inTelegram && tg.isVersionAtLeast('6.9');

/** Просим разрешение боту писать, если его ещё нет. Отказ — не повод не принимать заказ. */
export function ensureWriteAccess(): Promise<void> {
  if (!inTelegram || !tg.isVersionAtLeast('6.9') || tg.initDataUnsafe.user?.allows_write_to_pm) {
    return Promise.resolve();
  }
  return new Promise((resolve) => tg.requestWriteAccess(() => resolve()));
}

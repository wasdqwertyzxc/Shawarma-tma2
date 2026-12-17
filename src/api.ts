import { authHeader, inTelegram } from './telegram';

export type Status = 'new' | 'accepted' | 'cooking' | 'delivering' | 'done' | 'cancelled';
export const STATUSES: Status[] = ['new', 'accepted', 'cooking', 'delivering', 'done', 'cancelled'];

export type User = { id: number; firstName: string; isAdmin: boolean };
export type Category = { id: number; name: string; sort: number; isHidden: boolean };
export type MenuItem = {
  id: number;
  categoryId: number;
  name: string;
  description: string;
  photoUrl: string | null;
  price: number;
  isAvailable: boolean;
  isHidden: boolean;
  sort: number;
};
export type Menu = { categories: Category[]; items: MenuItem[] };
export type OrderItem = { itemId: number; name: string; price: number; qty: number };
export type Order = {
  id: number;
  customerName: string;
  phone: string;
  deliveryType: 'delivery' | 'pickup';
  address: string | null;
  comment: string | null;
  status: Status;
  total: number;
  notifyError: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** fetch к нашему API: заголовок Authorization, JSON, ошибка с текстом из {error}. */
export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  const auth = authHeader();
  if (auth) headers.Authorization = auth;

  let res: Response;
  try {
    res = await fetch(path, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(0, 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.');
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) {
      throw new ApiError(401, inTelegram
        ? 'Сессия устарела — закройте и откройте приложение заново'
        : 'Откройте приложение через бота в Telegram');
    }
    throw new ApiError(res.status, data?.error ?? 'Что-то пошло не так');
  }
  return data as T;
}

export function errorText(e: unknown): string {
  return e instanceof Error ? e.message : 'Что-то пошло не так';
}

export function statusLabel(status: Status, deliveryType: Order['deliveryType']): string {
  if (status === 'delivering' && deliveryType === 'pickup') return 'Готов к выдаче';
  if (status === 'done' && deliveryType === 'pickup') return 'Выдан';
  return {
    new: 'Новый',
    accepted: 'Принят',
    cooking: 'Готовится',
    delivering: 'В пути',
    done: 'Доставлен',
    cancelled: 'Отменён',
  }[status];
}

/** Сумма и количество в корзине по свежему меню (в корзине только id и количество). */
export function cartTotal(menu: Menu, cart: Record<number, number>) {
  let sum = 0;
  let count = 0;
  for (const item of menu.items) {
    const qty = cart[item.id] ?? 0;
    sum += item.price * qty;
    count += qty;
  }
  return { sum, count };
}

/** Цены — целые приднестровские рубли. */
export const rub = (n: number) => `${n.toLocaleString('ru-RU')} руб.`;

/** Время заказа — по часовому поясу ПМР. */
export const orderTime = (iso: string) =>
  new Date(iso).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Chisinau' });

/** +37377712345 → «+373 777 12345» для показа. */
export const formatPhone = (p: string) => (/^\+373\d{8}$/.test(p) ? `+373 ${p.slice(4, 7)} ${p.slice(7)}` : p);

/** Телефон ПМР: +373 и 8 цифр; местный формат 0777 12345 приводим к +37377712345. */
export function normalizePhone(raw: string): string | null {
  const d = raw.replace(/\D/g, '');
  const full = d.length === 9 && d.startsWith('0') ? `373${d.slice(1)}`
    : d.length === 12 && d.startsWith('3730') ? `373${d.slice(4)}`
    : d;
  return /^373\d{8}$/.test(full) ? `+${full}` : null;
}

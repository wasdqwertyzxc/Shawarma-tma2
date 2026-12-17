import { sql } from './db.js';

export const STATUSES = ['new', 'accepted', 'cooking', 'delivering', 'done', 'cancelled'] as const;
export type Status = (typeof STATUSES)[number];
export const CLOSED: Status[] = ['done', 'cancelled'];

export function isStatus(v: unknown): v is Status {
  return typeof v === 'string' && (STATUSES as readonly string[]).includes(v);
}

/** Текст для сообщения клиенту: «Заказ №15: готовится». */
export function statusText(status: Status, deliveryType: string): string {
  const texts: Record<Status, string> = {
    new: 'новый',
    accepted: 'принят',
    cooking: 'готовится',
    delivering: deliveryType === 'pickup' ? 'готов к выдаче' : 'в пути',
    done: deliveryType === 'pickup' ? 'выдан' : 'доставлен',
    cancelled: 'отменён',
  };
  return texts[status];
}

export type OrderRow = {
  id: number;
  userId: string; // bigint приходит строкой — сравнивать через Number()
  customerName: string;
  phone: string;
  deliveryType: 'delivery' | 'pickup';
  address: string | null;
  comment: string | null;
  status: Status;
  total: number;
  notifyError: string | null;
  createdAt: Date;
  updatedAt: Date;
  items?: unknown[];
};

const columns = sql.unsafe(`id, tg_user_id as "userId", customer_name as "customerName", phone,
  delivery_type as "deliveryType", address, comment, status, total,
  notify_error as "notifyError", created_at as "createdAt", updated_at as "updatedAt"`); // постоянная строка, без данных пользователя

/** Подтягивает позиции сразу для всех заказов одним запросом. */
async function withItems(orders: OrderRow[]): Promise<OrderRow[]> {
  if (orders.length === 0) return orders;
  const ids = orders.map((o) => o.id);
  const items = (await sql`select order_id as "orderId", item_id as "itemId", name, price, qty
    from order_items where order_id = any(${ids}::int[]) order by id`) as { orderId: number }[];
  for (const o of orders) o.items = items.filter((i) => i.orderId === o.id);
  return orders;
}

export async function getOrder(id: number): Promise<OrderRow | null> {
  const rows = (await sql`select ${columns} from orders where id = ${id}`) as OrderRow[];
  return (await withItems(rows))[0] ?? null;
}

/** userId = null — заказы всех клиентов (для оператора). status: null | 'active' | конкретный статус. */
export async function listOrders(userId: number | null, status: string | null): Promise<OrderRow[]> {
  const rows = (await sql`select ${columns} from orders
    where (${userId}::bigint is null or tg_user_id = ${userId})
      and (${status}::text is null
           or (${status} = 'active' and status not in ('done', 'cancelled'))
           or status = ${status})
    order by id desc`) as OrderRow[];
  return withItems(rows);
}

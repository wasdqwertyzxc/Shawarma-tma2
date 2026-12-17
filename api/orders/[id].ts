import { authenticate } from '../../server/auth.js';
import { sql } from '../../server/db.js';
import { handler, HttpError, idFromUrl, readJson } from '../../server/http.js';
import { CLOSED, getOrder, isStatus, statusText } from '../../server/orders.js';
import { sendMessage } from '../../server/telegram.js';

/** Заказ, если он принадлежит пользователю или пользователь — оператор. Чужой — 404. */
async function findOrder(req: Request) {
  const user = authenticate(req);
  const id = idFromUrl(req, 'Неверный номер заказа');
  const order = await getOrder(id);
  if (!order || (!user.isAdmin && Number(order.userId) !== user.id)) throw new HttpError(404, 'Заказ не найден');
  return { user, order };
}

export const GET = handler(async (req) => {
  const { order } = await findOrder(req);
  return Response.json({ order });
});

export const PATCH = handler(async (req) => {
  const { user, order } = await findOrder(req);
  const { status } = await readJson(req);
  if (!isStatus(status)) throw new HttpError(400, 'Неизвестный статус');
  if (CLOSED.includes(order.status)) throw new HttpError(409, 'Заказ уже закрыт');
  // клиент может только отменить свой новый заказ
  if (!user.isAdmin && !(order.status === 'new' && status === 'cancelled')) {
    throw new HttpError(403, 'Отменить можно только новый заказ');
  }

  const updated = await sql`update orders set status = ${status}, updated_at = now()
    where id = ${order.id} and status not in ('done', 'cancelled') returning id`;
  if (updated.length === 0) throw new HttpError(409, 'Заказ уже закрыт');

  // уведомление — после сохранения статуса; ошибка не откатывает статус
  const error = await sendMessage(Number(order.userId), `Заказ №${order.id}: ${statusText(status, order.deliveryType)}`);
  await sql`update orders set notify_error = ${error} where id = ${order.id}`;

  return Response.json({ order: await getOrder(order.id) });
});

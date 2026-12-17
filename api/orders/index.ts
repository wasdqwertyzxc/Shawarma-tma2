import { authenticate } from '../../server/auth.js';
import { sql } from '../../server/db.js';
import { handler, HttpError, readJson } from '../../server/http.js';
import { getOrder, isStatus, listOrders } from '../../server/orders.js';
import { checkText, MAX_INT, NAME_RE, TEXT_RE } from '../../server/text.js';

export const GET = handler(async (req) => {
  const user = authenticate(req);
  const params = new URL(req.url).searchParams;
  const all = params.get('scope') === 'all';
  if (all && !user.isAdmin) throw new HttpError(403, 'Нет доступа');
  const status = params.get('status');
  if (status !== null && status !== 'active' && !isStatus(status)) throw new HttpError(400, 'Неизвестный статус');

  const orders = await listOrders(all ? null : user.id, status);
  return Response.json({ orders });
});

export const POST = handler(async (req) => {
  const user = authenticate(req);
  const body = await readJson(req);

  // позиции: цены и сумму с фронта не берём — только id и количество
  const items = body.items;
  if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, 'Корзина пуста');
  if (items.length > 30) throw new HttpError(400, 'Слишком много позиций в заказе');
  const ids: number[] = [];
  const qtys: number[] = [];
  for (const it of items) {
    const itemId = (it as { itemId?: unknown })?.itemId;
    const qty = (it as { qty?: unknown })?.qty;
    if (!Number.isInteger(itemId) || (itemId as number) < 1 || (itemId as number) > MAX_INT || !Number.isInteger(qty) || (qty as number) < 1 || (qty as number) > 50) {
      throw new HttpError(400, 'Неверная позиция в заказе (количество — от 1 до 50)');
    }
    ids.push(itemId as number);
    qtys.push(qty as number);
  }

  const deliveryType = body.deliveryType;
  if (deliveryType !== 'delivery' && deliveryType !== 'pickup') throw new HttpError(400, 'Выберите доставку или самовывоз');
  let address: string | null = null;
  if (deliveryType === 'delivery') {
    address = checkText(typeof body.address === 'string' ? body.address : '', 'Адрес', NAME_RE, 200);
    if (address.length < 5) throw new HttpError(400, 'Укажите адрес доставки (не короче 5 символов)');
  }

  // телефон ПМР: +373 и 8 цифр (местный 0777 12345 → +37377712345)
  const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
  // только цифры, пробелы, скобки, дефис и один + в начале
  if (!/^\+?[\d\s()-]*$/.test(rawPhone)) throw new HttpError(400, 'Телефон: только цифры и + в начале');
  const digits = rawPhone.replace(/\D/g, '');
  const local = digits.length === 9 && digits.startsWith('0') ? `373${digits.slice(1)}` // 0777 12345
    : digits.length === 12 && digits.startsWith('3730') ? `373${digits.slice(4)}`      // +373 0777 12345
    : digits;
  const phone = `+${local}`;
  if (!/^\+373\d{8}$/.test(phone)) throw new HttpError(400, 'Укажите телефон ПМР: +373 777 12345 или 0777 12345');

  const comment = checkText(typeof body.comment === 'string' ? body.comment : '', 'Комментарий', TEXT_RE, 500);

  // все блюда существуют, не скрыты и в наличии
  const ok = (await sql`select m.id from menu_items m join categories c on c.id = m.category_id
    where m.id = any(${ids}::int[]) and m.is_available and not m.is_hidden and not c.is_hidden`) as { id: number }[];
  const okIds = new Set(ok.map((r) => r.id));
  const missing = ids.filter((id) => !okIds.has(id));
  if (missing.length > 0) {
    const names = (await sql`select name from menu_items where id = any(${missing}::int[])`) as { name: string }[];
    throw new HttpError(
      409,
      names.length > 0
        ? `Сейчас нет в наличии: ${names.map((n) => n.name).join(', ')}. Уберите из корзины и попробуйте снова.`
        : 'Некоторых блюд больше нет в меню. Обновите корзину.',
    );
  }

  // заказ и позиции — одним SQL-оператором (атомарно), цены и сумма — из базы
  const [created] = (await sql`
    with lines as (
      select m.id as item_id, m.name, m.price, x.qty
      from unnest(${ids}::int[], ${qtys}::int[]) as x(item_id, qty)
      join menu_items m on m.id = x.item_id
    ), o as (
      insert into orders (tg_user_id, customer_name, phone, delivery_type, address, comment, total)
      values (${user.id}, ${user.firstName}, ${phone}, ${deliveryType}, ${address}, ${comment || null},
              (select sum(price * qty) from lines))
      returning id
    ), i as (
      insert into order_items (order_id, item_id, name, price, qty)
      select o.id, lines.item_id, lines.name, lines.price, lines.qty from o, lines
    )
    select id from o`) as { id: number }[];

  return Response.json({ order: await getOrder(created.id) }, { status: 201 });
});

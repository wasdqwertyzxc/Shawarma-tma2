import { requireAdmin } from '../../../server/auth.js';
import { sql } from '../../../server/db.js';
import { handler, HttpError, idFromUrl, readJson } from '../../../server/http.js';
import { itemFields } from '../../../server/menu.js';

export const PATCH = handler(async (req) => {
  requireAdmin(req);
  const id = idFromUrl(req, 'Неверный номер блюда');
  const f = itemFields(await readJson(req), true);
  if (f.categoryId !== undefined) {
    const [cat] = await sql`select id from categories where id = ${f.categoryId}`;
    if (!cat) throw new HttpError(400, 'Нет такой категории');
  }
  const [item] = await sql`update menu_items set
      category_id  = coalesce(${f.categoryId ?? null}::int, category_id),
      name         = coalesce(${f.name ?? null}, name),
      description  = coalesce(${f.description ?? null}, description),
      photo_url    = case when ${f.photoUrl !== undefined} then ${f.photoUrl || null} else photo_url end,
      price        = coalesce(${f.price ?? null}::int, price),
      is_available = coalesce(${f.isAvailable ?? null}::boolean, is_available),
      is_hidden    = coalesce(${f.isHidden ?? null}::boolean, is_hidden),
      sort         = coalesce(${f.sort ?? null}::int, sort)
    where id = ${id}
    returning id, category_id as "categoryId", name, description, photo_url as "photoUrl", price,
              is_available as "isAvailable", is_hidden as "isHidden", sort`;
  if (!item) throw new HttpError(404, 'Блюдо не найдено');
  return Response.json({ item });
});

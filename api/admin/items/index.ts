import { requireAdmin } from '../../../server/auth.js';
import { sql } from '../../../server/db.js';
import { handler, HttpError, readJson } from '../../../server/http.js';
import { itemFields } from '../../../server/menu.js';

export const POST = handler(async (req) => {
  requireAdmin(req);
  const f = itemFields(await readJson(req), false);
  const [cat] = await sql`select id from categories where id = ${f.categoryId!}`;
  if (!cat) throw new HttpError(400, 'Нет такой категории');
  const [item] = await sql`insert into menu_items
      (category_id, name, description, photo_url, price, is_available, is_hidden, sort)
    values (${f.categoryId!}, ${f.name!}, ${f.description ?? ''}, ${f.photoUrl || null}, ${f.price!},
            ${f.isAvailable ?? true}, ${f.isHidden ?? false}, ${f.sort ?? 0})
    returning id, category_id as "categoryId", name, description, photo_url as "photoUrl", price,
              is_available as "isAvailable", is_hidden as "isHidden", sort`;
  return Response.json({ item }, { status: 201 });
});

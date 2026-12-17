import { authenticate } from '../server/auth.js';
import { sql } from '../server/db.js';
import { handler, HttpError } from '../server/http.js';

export const GET = handler(async (req) => {
  const user = authenticate(req);
  const all = new URL(req.url).searchParams.get('all') === '1';
  if (all && !user.isAdmin) throw new HttpError(403, 'Нет доступа');

  const [categories, items] = await Promise.all([
    sql`select id, name, sort, is_hidden as "isHidden"
        from categories where ${all} or not is_hidden
        order by sort, id`,
    sql`select id, category_id as "categoryId", name, description, photo_url as "photoUrl", price,
               is_available as "isAvailable", is_hidden as "isHidden", sort
        from menu_items m
        where ${all} or (not m.is_hidden
                         and not (select c.is_hidden from categories c where c.id = m.category_id))
        order by sort, id`,
  ]);
  return Response.json({ categories, items });
});

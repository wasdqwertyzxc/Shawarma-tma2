import { requireAdmin } from '../../../server/auth.js';
import { sql } from '../../../server/db.js';
import { handler, HttpError, idFromUrl, readJson } from '../../../server/http.js';
import { categoryFields } from '../../../server/menu.js';

export const PATCH = handler(async (req) => {
  requireAdmin(req);
  const id = idFromUrl(req, 'Неверный номер категории');
  const f = categoryFields(await readJson(req), true);
  const [category] = await sql`update categories set
      name = coalesce(${f.name ?? null}, name),
      sort = coalesce(${f.sort ?? null}::int, sort),
      is_hidden = coalesce(${f.isHidden ?? null}::boolean, is_hidden)
    where id = ${id}
    returning id, name, sort, is_hidden as "isHidden"`;
  if (!category) throw new HttpError(404, 'Категория не найдена');
  return Response.json({ category });
});

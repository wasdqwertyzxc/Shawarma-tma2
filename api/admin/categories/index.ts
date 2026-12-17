import { requireAdmin } from '../../../server/auth.js';
import { sql } from '../../../server/db.js';
import { handler, readJson } from '../../../server/http.js';
import { categoryFields } from '../../../server/menu.js';

export const POST = handler(async (req) => {
  requireAdmin(req);
  const f = categoryFields(await readJson(req), false);
  const [category] = await sql`insert into categories (name, sort, is_hidden)
    values (${f.name}, ${f.sort ?? 0}, ${f.isHidden ?? false})
    returning id, name, sort, is_hidden as "isHidden"`;
  return Response.json({ category }, { status: 201 });
});

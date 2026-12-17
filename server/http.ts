/** Ошибка с HTTP-статусом: handler() превратит её в {"error": message}. */
export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Обёртка обработчика: HttpError → JSON с её статусом, всё остальное → 500 + console.error. */
export function handler(fn: (req: Request) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    try {
      return await fn(req);
    } catch (e) {
      if (e instanceof HttpError) return Response.json({ error: e.message }, { status: e.status });
      console.error(e);
      return Response.json({ error: 'Что-то пошло не так' }, { status: 500 });
    }
  };
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new HttpError(400, 'Неверный формат запроса');
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'Неверный формат запроса');
  }
  return body as Record<string, unknown>;
}

/** id из адреса вида /api/orders/15 (Vercel передаёт его и в ?id=). */
export function idFromUrl(req: Request, message: string): number {
  const url = new URL(req.url);
  const id = Number(url.searchParams.get('id') ?? url.pathname.split('/').pop());
  if (!Number.isInteger(id) || id <= 0 || id > 2_147_483_647) throw new HttpError(400, message);
  return id;
}

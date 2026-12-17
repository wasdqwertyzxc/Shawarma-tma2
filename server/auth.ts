import { parse, validate } from '@tma.js/init-data-node';
import { HttpError } from './http.js';

export type AuthUser = { id: number; firstName: string; isAdmin: boolean };

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

export function mockAuthAllowed(req: Request): boolean {
  const vercelEnv = process.env.VERCEL_ENV ?? 'development';
  const local = LOCAL_HOSTS.has(new URL(req.url).hostname);
  return process.env.ALLOW_MOCK_AUTH === '1' && vercelEnv === 'development' && local;
}

function adminIds(): number[] {
  return (process.env.ADMIN_IDS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number);
}

/** Проверяет заголовок Authorization и возвращает пользователя. Иначе — 401. */
export function authenticate(req: Request): AuthUser {
  const header = req.headers.get('authorization') ?? '';
  let user: { id: number; first_name: string } | undefined;

  if (header.startsWith('tma ')) {
    const raw = header.slice('tma '.length);
    try {
      validate(raw, process.env.BOT_TOKEN!, { expiresIn: 86400 }); // подпись + срок 24 ч
      user = parse(raw).user;
    } catch {
      throw new HttpError(401, 'Нет авторизации');
    }
  } else if (header.startsWith('mock ') && mockAuthAllowed(req)) {
    try {
      // фронт шлёт JSON через encodeURIComponent; curl может прислать «сырой» UTF-8 (Node читает его как latin1)
      user = JSON.parse(decodeURIComponent(Buffer.from(header.slice('mock '.length), 'latin1').toString('utf8')));
    } catch {
      user = undefined;
    }
  }

  if (!user || !Number.isSafeInteger(user.id)) throw new HttpError(401, 'Нет авторизации');
  return { id: user.id, firstName: String(user.first_name ?? ''), isAdmin: adminIds().includes(user.id) };
}

/** То же, что authenticate(), но пускает только операторов из ADMIN_IDS. Иначе — 403. */
export function requireAdmin(req: Request): AuthUser {
  const user = authenticate(req);
  if (!user.isAdmin) throw new HttpError(403, 'Нет доступа');
  return user;
}

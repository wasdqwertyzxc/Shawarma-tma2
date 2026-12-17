import { HttpError } from './http.js';

// Проверка полей категорий и блюд из тела запроса.
// partial = true (PATCH): поле можно не передавать — тогда undefined, «не менять».

function str(body: Record<string, unknown>, key: string, label: string, partial: boolean, required: boolean) {
  const v = body[key];
  if (v === undefined) {
    if (required && !partial) throw new HttpError(400, `Укажите ${label}`);
    return undefined;
  }
  if (typeof v !== 'string') throw new HttpError(400, `Неверное поле: ${label}`);
  const s = v.trim();
  if (required && s === '') throw new HttpError(400, `Укажите ${label}`);
  return s;
}

function int(body: Record<string, unknown>, key: string, label: string, min: number) {
  const v = body[key];
  if (v === undefined) return undefined;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min) throw new HttpError(400, `Неверное поле: ${label}`);
  return v;
}

function bool(body: Record<string, unknown>, key: string, label: string) {
  const v = body[key];
  if (v === undefined) return undefined;
  if (typeof v !== 'boolean') throw new HttpError(400, `Неверное поле: ${label}`);
  return v;
}

export function categoryFields(body: Record<string, unknown>, partial: boolean) {
  return {
    name: str(body, 'name', 'название', partial, true),
    sort: int(body, 'sort', 'порядок', -1_000_000),
    isHidden: bool(body, 'isHidden', 'скрыта'),
  };
}

export function itemFields(body: Record<string, unknown>, partial: boolean) {
  const categoryId = int(body, 'categoryId', 'категория', 1);
  if (!partial && categoryId === undefined) throw new HttpError(400, 'Укажите категорию');
  const price = int(body, 'price', 'цена', 0);
  if (!partial && price === undefined) throw new HttpError(400, 'Укажите цену (целое число ≥ 0)');

  // photoUrl: undefined — не менять, '' — убрать фото, иначе только https-ссылка
  let photoUrl = str(body, 'photoUrl', 'ссылка на фото', partial, false);
  if (photoUrl) {
    let ok = false;
    try {
      ok = new URL(photoUrl).protocol === 'https:';
    } catch {
      ok = false;
    }
    if (!ok) throw new HttpError(400, 'Фото — только ссылкой https://…');
  }

  return {
    categoryId,
    name: str(body, 'name', 'название', partial, true),
    description: str(body, 'description', 'описание', partial, false),
    photoUrl,
    price,
    isAvailable: bool(body, 'isAvailable', 'в наличии'),
    isHidden: bool(body, 'isHidden', 'скрыто'),
    sort: int(body, 'sort', 'порядок', -1_000_000),
  };
}

import { HttpError } from './http.js';

// Разрешённые символы в текстовых полях. Всё остальное (_ = ; < > { } [ ] \ | ` ~ ^ * $ # @ & и т. п.) — 400.
// Названия и адрес: буквы, цифры, пробел и . , - ( ) « » " ' № % /
export const NAME_RE = /^[\p{L}\p{N} .,()«»"'№%/-]+$/u;
// Комментарий и описание: то же плюс переводы строк и ! ? : +
export const TEXT_RE = /^[\p{L}\p{N}\s.,!?:()«»"'№%/+-]+$/u;

export const MAX_INT = 2_147_483_647; // предел int в Postgres

/** Проверяет текст: обрезает пробелы, длину и набор символов. Пустая строка — '' (поле не заполнено). */
export function checkText(value: string, label: string, re: RegExp, max: number): string {
  const s = value.trim();
  if (s.length > max) throw new HttpError(400, `${label}: не длиннее ${max} символов`);
  if (s !== '' && !re.test(s)) throw new HttpError(400, `${label}: недопустимые символы`);
  return s;
}

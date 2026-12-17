// Фильтры ввода: лишние символы просто не вводятся. Сервер проверяет то же самое ещё раз.

/** Телефон: цифры, пробел, скобки, дефис и один + только в начале. */
export function onlyPhone(v: string): string {
  const plus = v.trimStart().startsWith('+') ? '+' : '';
  return (plus + v.replace(/[^\d\s()-]/g, '')).slice(0, 20);
}

/** Названия и адрес: буквы, цифры, пробел и . , - ( ) « » " ' № % / */
export function onlyName(v: string): string {
  return v.replace(/[^\p{L}\p{N} .,()«»"'№%/-]/gu, '');
}

/** Комментарий и описание: то же плюс переводы строк и ! ? : + */
export function onlyText(v: string): string {
  return v.replace(/[^\p{L}\p{N}\s.,!?:()«»"'№%/+-]/gu, '');
}

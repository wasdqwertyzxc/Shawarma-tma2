/** Отправляет сообщение от бота. Возвращает null при успехе или текст ошибки — не бросает исключений. */
export async function sendMessage(chatId: number, text: string): Promise<string | null> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(5000),
    });
    const body = (await res.json()) as { ok: boolean; description?: string };
    return body.ok ? null : (body.description ?? `HTTP ${res.status}`);
  } catch (e) {
    console.error('sendMessage:', e instanceof Error ? e.message : e);
    return 'Telegram не ответил';
  }
}

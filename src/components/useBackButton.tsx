import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { inTelegram, tg } from '../telegram';

/**
 * Нативная «Назад» для внутренних экранов. Если экран открыт первым (истории внутри приложения нет) —
 * ведём на fallback, а не уходим из приложения.
 */
export function useBackButton(fallback: string, enabled = true) {
  const navigate = useNavigate();
  const location = useLocation();
  const hasHistory = location.key !== 'default';

  useEffect(() => {
    if (!inTelegram || !enabled) return;
    const back = () => (hasHistory ? navigate(-1) : navigate(fallback, { replace: true }));
    tg.BackButton.show();
    tg.BackButton.onClick(back);
    return () => {
      tg.BackButton.offClick(back);
      tg.BackButton.hide();
    };
  }, [navigate, fallback, hasHistory, enabled]);

  // вне Telegram — обычная ссылка «Назад»
  if (inTelegram || !enabled) return null;
  return (
    <button className="back-link" onClick={() => (hasHistory ? navigate(-1) : navigate(fallback, { replace: true }))}>
      ← Назад
    </button>
  );
}

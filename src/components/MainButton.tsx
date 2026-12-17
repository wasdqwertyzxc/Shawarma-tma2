import { useEffect, useRef } from 'react';
import { inTelegram, tg } from '../telegram';

type Props = { text: string; onClick: () => void; disabled?: boolean; loading?: boolean };

/** Нижняя кнопка: в Telegram — нативная MainButton, вне Telegram — обычная HTML-кнопка внизу экрана. */
export function MainButton(props: Props) {
  return inTelegram ? <TelegramMainButton {...props} /> : <HtmlMainButton {...props} />;
}

function TelegramMainButton({ text, onClick, disabled = false, loading = false }: Props) {
  const cb = useRef(onClick);
  cb.current = onClick; // всегда свежий обработчик, без переподписки

  useEffect(() => {
    const mb = tg.MainButton;
    const handler = () => cb.current();
    mb.onClick(handler);
    return () => {
      mb.offClick(handler);
      mb.hide();
    };
  }, []);

  useEffect(() => {
    tg.MainButton.setParams({ text, is_visible: true, is_active: !disabled });
    if (loading) tg.MainButton.showProgress();
    else tg.MainButton.hideProgress();
  }, [text, disabled, loading]);

  return null;
}

function HtmlMainButton({ text, onClick, disabled = false, loading = false }: Props) {
  return (
    <div className="main-button-bar">
      <button className="main-button" onClick={onClick} disabled={disabled || loading}>
        {loading ? 'Подождите…' : text}
      </button>
    </div>
  );
}

import { useEffect, useRef, useState, type FocusEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { api, errorText, normalizePhone, rub, type Menu, type Order } from '../api';
import { useCart } from '../cart';
import { MainButton } from '../components/MainButton';
import { QtyControl } from '../components/QtyControl';
import { ErrorBox, Loading } from '../components/Status';
import { useBackButton } from '../components/useBackButton';
import { canRequestContact, ensureWriteAccess, showAlert, tg } from '../telegram';
import { onlyName, onlyPhone, onlyText } from '../input';
import { useApi } from '../useApi';
import { cartTotal } from './MenuPage';

// поле, на котором фокус, — в видимую область (клавиатура на телефоне)
const scrollIntoView = (e: FocusEvent<HTMLElement>) => {
  const el = e.currentTarget;
  setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
};

export default function CartPage() {
  // «Назад» — только если в корзину пришли с другого экрана (вкладка «Корзина» — главный экран)
  const location = useLocation();
  const backLink = useBackButton('/', location.key !== 'default');
  const { data: menu, error, loading, reload } = useApi<Menu>('/api/menu');
  const { cart, prune, clear } = useCart();
  const navigate = useNavigate();

  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false); // защита от повторного нажатия

  useEffect(() => {
    if (menu) prune(new Set(menu.items.map((i) => i.id)));
  }, [menu]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <div className="page">{backLink}<Loading /></div>;
  if (!menu) return <div className="page">{backLink}<ErrorBox text={error ?? 'Не удалось загрузить корзину'} onRetry={reload} /></div>;

  const lines = menu.items.filter((i) => cart[i.id]);
  const { sum } = cartTotal(menu, cart);

  if (lines.length === 0) {
    return (
      <div className="page">
        {backLink}
        <p className="hint center">Корзина пуста</p>
        <p className="center"><Link to="/">Перейти в меню</Link></p>
      </div>
    );
  }

  function askPhone() {
    tg.requestContact((shared, res) => {
      if (shared && res?.status === 'sent') {
        setPhone(onlyPhone(`+${res.responseUnsafe.contact.phone_number.replace(/^\+/, '')}`));
      }
    });
  }

  function validate(): string | null {
    if (deliveryType === 'delivery' && address.trim().length < 5) return 'Укажите адрес доставки (не короче 5 символов)';
    if (!normalizePhone(phone)) return 'Укажите телефон ПМР: +373 777 12345 или 0777 12345';
    if (comment.length > 500) return 'Комментарий — не длиннее 500 символов';
    return null;
  }

  async function submit() {
    if (sendingRef.current) return;
    const v = validate();
    setFormError(v);
    if (v) return;

    sendingRef.current = true;
    setSending(true);
    try {
      await ensureWriteAccess();
      const { order } = await api<{ order: Order }>('/api/orders', {
        method: 'POST',
        body: {
          items: lines.map((i) => ({ itemId: i.id, qty: cart[i.id] })),
          deliveryType,
          address: deliveryType === 'delivery' ? address : undefined,
          phone,
          comment,
        },
      });
      clear();
      tg.HapticFeedback.notificationOccurred('success');
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (e) {
      tg.HapticFeedback.notificationOccurred('error');
      showAlert(errorText(e));
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  return (
    <div className="page">
      {backLink}
      <h1>Корзина</h1>
      <ul className="list">
        {lines.map((item) => (
          <li key={item.id} className="row">
            <div>
              <div>{item.name}</div>
              <div className="hint">
                {item.isAvailable ? rub(item.price * cart[item.id]) : 'Нет в наличии — уберите из корзины'}
              </div>
            </div>
            <QtyControl id={item.id} />
          </li>
        ))}
      </ul>
      <p className="row"><span>Итого</span><b>{rub(sum)}</b></p>

      <h2>Оформление</h2>
      <div className="segmented">
        <button className={deliveryType === 'delivery' ? 'active' : ''} onClick={() => setDeliveryType('delivery')}>
          Доставка
        </button>
        <button
          className={deliveryType === 'pickup' ? 'active' : ''}
          onClick={() => {
            setDeliveryType('pickup');
            setAddress(''); // чтобы адрес не уехал на сервер
          }}
        >
          Самовывоз
        </button>
      </div>

      {deliveryType === 'delivery' && (
        <label className="field">
          Адрес
          <input value={address} maxLength={200} onChange={(e) => setAddress(onlyName(e.target.value))} onFocus={scrollIntoView}
                 placeholder="г. Тирасполь, ул. 25 Октября, 101, кв. 5" autoComplete="street-address" />
        </label>
      )}

      <label className="field">
        Телефон
        <span className="field-row">
          <input type="tel" inputMode="tel" value={phone} maxLength={20} onChange={(e) => setPhone(onlyPhone(e.target.value))}
                 onFocus={scrollIntoView} placeholder="+373 777 12345" autoComplete="tel" />
          {canRequestContact && <button className="btn" type="button" onClick={askPhone}>Из Telegram</button>}
        </span>
      </label>

      <label className="field">
        Комментарий
        <textarea value={comment} onChange={(e) => setComment(onlyText(e.target.value))} onFocus={scrollIntoView}
                  maxLength={500} rows={3} placeholder="Например: без лука" />
      </label>

      {formError && <p className="error-text">{formError}</p>}

      <MainButton text={`Оформить заказ · ${rub(sum)}`} onClick={submit} loading={sending} />
    </div>
  );
}

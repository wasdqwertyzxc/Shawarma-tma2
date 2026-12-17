import { useState } from 'react';
import { useParams } from 'react-router';
import { api, errorText, rub, type Order } from '../api';
import { ErrorBox, Loading } from '../components/Status';
import { StatusBadge } from '../components/StatusBadge';
import { useBackButton } from '../components/useBackButton';
import { showAlert } from '../telegram';
import { useApi } from '../useApi';

export default function OrderPage() {
  const backLink = useBackButton('/orders');
  const { id } = useParams();
  const [closed, setClosed] = useState(false);
  // опрос раз в 5 секунд, пока заказ не закрыт
  const { data, error, loading, reload } = useApi<{ order: Order }>(`/api/orders/${id}`, closed ? undefined : 5000);
  const [cancelling, setCancelling] = useState(false);

  const order = data?.order;
  const isClosed = order?.status === 'done' || order?.status === 'cancelled';
  if (isClosed !== closed && order) setClosed(isClosed);

  if (loading) return <div className="page">{backLink}<Loading /></div>;
  if (!order) return <div className="page">{backLink}<ErrorBox text={error ?? 'Не удалось загрузить заказ'} onRetry={reload} /></div>;

  async function cancel() {
    setCancelling(true);
    try {
      await api(`/api/orders/${order!.id}`, { method: 'PATCH', body: { status: 'cancelled' } });
      reload();
    } catch (e) {
      showAlert(errorText(e));
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="page">
      {backLink}
      <h1>Заказ №{order.id}</h1>
      <p><StatusBadge order={order} /></p>
      {error && <p className="hint">Нет связи — статус может быть неактуальным</p>}
      <ul className="list">
        {order.items.map((i) => (
          <li key={i.itemId} className="row">
            <span>{i.name} × {i.qty}</span>
            <span>{rub(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <p className="row"><span>Итого</span><b>{rub(order.total)}</b></p>
      <p>{order.deliveryType === 'delivery' ? `Доставка: ${order.address}` : 'Самовывоз'}</p>
      <p>Телефон: {order.phone}</p>
      {order.comment && <p>Комментарий: {order.comment}</p>}
      <p className="hint">
        Создан {new Date(order.createdAt).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}
      </p>
      {order.status === 'new' && (
        <button className="btn btn-danger" onClick={cancel} disabled={cancelling}>
          {cancelling ? 'Отменяем…' : 'Отменить заказ'}
        </button>
      )}
    </div>
  );
}

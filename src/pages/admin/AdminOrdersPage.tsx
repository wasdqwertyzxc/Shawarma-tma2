import { useState } from 'react';
import { Link } from 'react-router';
import { api, errorText, rub, statusLabel, type Order, type Status } from '../../api';
import { ErrorBox, Loading } from '../../components/Status';
import { StatusBadge } from '../../components/StatusBadge';
import { showAlert, tg } from '../../telegram';
import { useApi } from '../../useApi';

const NEXT: Partial<Record<Status, Status>> = {
  new: 'accepted',
  accepted: 'cooking',
  cooking: 'delivering',
  delivering: 'done',
};

const FILTERS: { value: string; label: string }[] = [
  { value: 'active', label: 'Активные' },
  { value: 'new', label: 'Новые' },
  { value: 'accepted', label: 'Приняты' },
  { value: 'cooking', label: 'Готовятся' },
  { value: 'delivering', label: 'В пути' },
  { value: 'done', label: 'Доставлены' },
  { value: 'cancelled', label: 'Отменены' },
];

export default function AdminOrdersPage() {
  const [filter, setFilter] = useState('active');
  const { data, error, loading, reload } = useApi<{ orders: Order[] }>(
    `/api/orders?scope=all&status=${filter}`,
    5000,
  );
  const [busy, setBusy] = useState<number | null>(null);

  async function setStatus(order: Order, status: Status) {
    setBusy(order.id);
    try {
      await api(`/api/orders/${order.id}`, { method: 'PATCH', body: { status } });
      tg.HapticFeedback.notificationOccurred('success');
      reload();
    } catch (e) {
      showAlert(errorText(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="page">
      <nav className="subnav">
        <b>Заказы</b>
        <Link to="/admin/menu">Редактор меню →</Link>
      </nav>
      <div className="chips">
        {FILTERS.map((f) => (
          <button key={f.value} className={filter === f.value ? 'chip active' : 'chip'} onClick={() => setFilter(f.value)}>
            {f.label}
          </button>
        ))}
      </div>

      {loading && <Loading />}
      {!loading && !data && <ErrorBox text={error ?? 'Не удалось загрузить заказы'} onRetry={reload} />}
      {data && error && <p className="hint">Нет связи — показаны последние данные</p>}
      {data && data.orders.length === 0 && <p className="hint center">Заказов нет</p>}

      {data?.orders.map((o) => {
        const next = NEXT[o.status];
        const open = o.status !== 'done' && o.status !== 'cancelled';
        return (
          <article key={o.id} className="card order-card">
            <div className="row">
              <b>№{o.id} · {new Date(o.createdAt).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}</b>
              <StatusBadge order={o} />
            </div>
            <ul className="list">
              {o.items.map((i) => (
                <li key={i.itemId} className="row"><span>{i.name} × {i.qty}</span><span>{rub(i.price * i.qty)}</span></li>
              ))}
            </ul>
            <p className="row"><span>Итого</span><b>{rub(o.total)}</b></p>
            <p>{o.customerName}, <a href={`tel:${o.phone}`}>{o.phone}</a></p>
            <p>{o.deliveryType === 'delivery' ? `Доставка: ${o.address}` : 'Самовывоз'}</p>
            {o.comment && <p>Комментарий: {o.comment}</p>}
            {o.notifyError && <p className="error-text">Бот не доставил уведомление: {o.notifyError}</p>}
            {open && (
              <div className="actions">
                {next && (
                  <button className="btn" disabled={busy === o.id} onClick={() => setStatus(o, next)}>
                    → {statusLabel(next, o.deliveryType)}
                  </button>
                )}
                <button className="btn btn-danger" disabled={busy === o.id} onClick={() => setStatus(o, 'cancelled')}>
                  Отменить
                </button>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

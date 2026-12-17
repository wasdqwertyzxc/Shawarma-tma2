import { Link } from 'react-router';
import { rub, type Order } from '../api';
import { ErrorBox, Loading } from '../components/Status';
import { StatusBadge } from '../components/StatusBadge';
import { useApi } from '../useApi';

export default function OrdersPage() {
  const { data, error, loading, reload } = useApi<{ orders: Order[] }>('/api/orders', 5000);

  if (loading) return <Loading />;
  if (!data) return <ErrorBox text={error ?? 'Не удалось загрузить заказы'} onRetry={reload} />;

  return (
    <div className="page">
      <h1>Мои заказы</h1>
      {error && <p className="hint">Нет связи — показаны последние данные</p>}
      {data.orders.length === 0 && (
        <p className="hint center">Заказов пока нет. <Link to="/">В меню</Link></p>
      )}
      <ul className="list">
        {data.orders.map((o) => (
          <li key={o.id}>
            <Link to={`/orders/${o.id}`} className="row card-link">
              <span>
                <b>№{o.id}</b>{' '}
                <span className="hint">{new Date(o.createdAt).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' })}</span>
                <br />
                {rub(o.total)}
              </span>
              <StatusBadge order={o} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

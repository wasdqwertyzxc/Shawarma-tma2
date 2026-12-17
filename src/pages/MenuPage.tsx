import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { rub, type Menu } from '../api';
import { useCart } from '../cart';
import { MainButton } from '../components/MainButton';
import { Photo } from '../components/Photo';
import { QtyControl } from '../components/QtyControl';
import { ErrorBox, Loading } from '../components/Status';
import { useApi } from '../useApi';

export function cartTotal(menu: Menu, cart: Record<number, number>) {
  let sum = 0;
  let count = 0;
  for (const item of menu.items) {
    const qty = cart[item.id] ?? 0;
    sum += item.price * qty;
    count += qty;
  }
  return { sum, count };
}

export default function MenuPage() {
  const { data: menu, error, loading, reload } = useApi<Menu>('/api/menu');
  const { cart, prune } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (menu) prune(new Set(menu.items.map((i) => i.id)));
  }, [menu]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Loading />;
  if (!menu) return <ErrorBox text={error ?? 'Не удалось загрузить меню'} onRetry={reload} />;

  const { sum, count } = cartTotal(menu, cart);

  return (
    <div className="page">
      {menu.categories.map((cat) => {
        const items = menu.items.filter((i) => i.categoryId === cat.id);
        if (items.length === 0) return null;
        return (
          <section key={cat.id}>
            <h2>{cat.name}</h2>
            <div className="grid">
              {items.map((item) => (
                <article key={item.id} className={`card ${item.isAvailable ? '' : 'card-off'}`}>
                  <Link to={`/item/${item.id}`} className="card-link">
                    <Photo url={item.photoUrl} alt={item.name} />
                    <h3>{item.name}</h3>
                    <p className="hint clamp">{item.description}</p>
                  </Link>
                  <div className="card-bottom">
                    <b>{rub(item.price)}</b>
                    {item.isAvailable ? <QtyControl id={item.id} /> : <span className="hint">Нет в наличии</span>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
      {menu.items.length === 0 && <p className="hint center">Меню пока пустое</p>}
      {count > 0 && <MainButton text={`Корзина · ${rub(sum)}`} onClick={() => navigate('/cart')} />}
    </div>
  );
}

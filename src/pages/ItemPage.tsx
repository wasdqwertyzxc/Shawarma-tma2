import { useNavigate, useParams } from 'react-router';
import { rub, type Menu } from '../api';
import { useCart } from '../cart';
import { MainButton } from '../components/MainButton';
import { Photo } from '../components/Photo';
import { QtyControl } from '../components/QtyControl';
import { ErrorBox, Loading } from '../components/Status';
import { useBackButton } from '../components/useBackButton';
import { useApi } from '../useApi';
import { cartTotal } from './MenuPage';

export default function ItemPage() {
  const backLink = useBackButton('/');
  const { id } = useParams();
  const { data: menu, error, loading, reload } = useApi<Menu>('/api/menu');
  const { cart } = useCart();
  const navigate = useNavigate();

  if (loading) return <div className="page">{backLink}<Loading /></div>;
  if (!menu) return <div className="page">{backLink}<ErrorBox text={error ?? 'Не удалось загрузить блюдо'} onRetry={reload} /></div>;

  const item = menu.items.find((i) => i.id === Number(id));
  if (!item) return <div className="page">{backLink}<p className="hint center">Такого блюда нет в меню</p></div>;

  const { sum, count } = cartTotal(menu, cart);

  return (
    <div className="page">
      {backLink}
      <Photo url={item.photoUrl} alt={item.name} />
      <h1>{item.name}</h1>
      <p>{item.description}</p>
      <div className="card-bottom">
        <b className="price">{rub(item.price)}</b>
        {item.isAvailable ? <QtyControl id={item.id} /> : <span className="hint">Нет в наличии</span>}
      </div>
      {count > 0 && <MainButton text={`Корзина · ${rub(sum)}`} onClick={() => navigate('/cart')} />}
    </div>
  );
}

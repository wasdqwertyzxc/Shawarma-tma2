import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router';
import type { User } from './api';
import { CartProvider, useCart } from './cart';
import { ErrorBox, Loading } from './components/Status';
import AdminMenuPage from './pages/admin/AdminMenuPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import CartPage from './pages/CartPage';
import ItemPage from './pages/ItemPage';
import MenuPage from './pages/MenuPage';
import OrderPage from './pages/OrderPage';
import OrdersPage from './pages/OrdersPage';
import { useApi } from './useApi';

export default function App() {
  // роль решает сервер: /api/me говорит, оператор ли пользователь
  const { data, error, loading, reload } = useApi<{ user: User }>('/api/me');

  if (loading) return <Loading />;
  if (!data) return <div className="page"><ErrorBox text={error ?? 'Не удалось загрузить'} onRetry={reload} /></div>;

  const isAdmin = data.user.isAdmin;
  return (
    <BrowserRouter>
      <CartProvider>
        <Tabs isAdmin={isAdmin} />
        <main>
          <Routes>
            <Route path="/" element={<MenuPage />} />
            <Route path="/item/:id" element={<ItemPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id" element={<OrderPage />} />
            {isAdmin && <Route path="/admin" element={<AdminOrdersPage />} />}
            {isAdmin && <Route path="/admin/menu" element={<AdminMenuPage />} />}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </CartProvider>
    </BrowserRouter>
  );
}

function Tabs({ isAdmin }: { isAdmin: boolean }) {
  const { cart } = useCart();
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  return (
    <nav className="tabs">
      <NavLink to="/" end>Меню</NavLink>
      <NavLink to="/cart">Корзина{count > 0 && ` (${count})`}</NavLink>
      <NavLink to="/orders">Заказы</NavLink>
      {isAdmin && <NavLink to="/admin">Оператор</NavLink>}
    </nav>
  );
}

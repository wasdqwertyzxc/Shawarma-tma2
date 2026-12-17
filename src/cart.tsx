import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

// Корзина хранит только id и количество; название и цену берём из свежего меню.
type Cart = Record<number, number>;

type CartApi = {
  cart: Cart;
  add: (id: number) => void;
  remove: (id: number) => void;
  prune: (existingIds: Set<number>) => void;
  clear: () => void;
};

const CartContext = createContext<CartApi | null>(null);

function load(): Cart {
  try {
    const v = JSON.parse(localStorage.getItem('cart') ?? '{}');
    return typeof v === 'object' && v !== null ? v : {};
  } catch {
    return {};
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>(load);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const value: CartApi = {
    cart,
    add: (id) => setCart((c) => ({ ...c, [id]: Math.min((c[id] ?? 0) + 1, 50) })),
    remove: (id) =>
      setCart((c) => {
        const next = { ...c };
        if ((next[id] ?? 0) > 1) next[id] -= 1;
        else delete next[id];
        return next;
      }),
    prune: (existingIds) =>
      setCart((c) => {
        const stale = Object.keys(c).filter((id) => !existingIds.has(Number(id)));
        if (stale.length === 0) return c;
        const next = { ...c };
        for (const id of stale) delete next[Number(id)];
        return next;
      }),
    clear: () => setCart({}),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart вне CartProvider');
  return ctx;
}

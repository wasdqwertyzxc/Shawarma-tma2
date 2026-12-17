import { useCart } from '../cart';
import { tg } from '../telegram';

/** «Добавить» или «− 2 +» для блюда. */
export function QtyControl({ id }: { id: number }) {
  const { cart, add, remove } = useCart();
  const qty = cart[id] ?? 0;
  const plus = () => {
    tg.HapticFeedback.impactOccurred('light');
    add(id);
  };
  if (qty === 0) {
    return <button className="btn" onClick={plus}>Добавить</button>;
  }
  return (
    <span className="qty">
      <button className="btn btn-round" onClick={() => remove(id)} aria-label="Убрать одну">−</button>
      <b>{qty}</b>
      <button className="btn btn-round" onClick={plus} aria-label="Добавить ещё" disabled={qty >= 50}>+</button>
    </span>
  );
}

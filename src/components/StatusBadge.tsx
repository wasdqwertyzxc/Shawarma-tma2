import { statusLabel, type Order } from '../api';

export function StatusBadge({ order }: { order: Pick<Order, 'status' | 'deliveryType'> }) {
  return <span className={`badge badge-${order.status}`}>{statusLabel(order.status, order.deliveryType)}</span>;
}

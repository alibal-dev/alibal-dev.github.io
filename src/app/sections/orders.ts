import type { Text } from '../core/i18n';

export type OrderStatus = 'preparing' | 'shipped' | 'delivered' | 'cancelled';
export interface Order {
  id: number;
  customer: string;
  product: Text;
  quantity: number;
  total: number;
  status: OrderStatus;
  /** Aralık ayının günü */
  day: number;
}
export interface OrderQuery {
  search: string;
  status: OrderStatus | '';
  page: number;
}

export const PAGE_SIZE = 6;
export const statusLabels: Record<OrderStatus, Text> = {
  preparing: 'Hazırlanıyor',
  shipped: 'Kargoda',
  delivered: 'Teslim edildi',
  cancelled: 'İptal edildi',
};

const CUSTOMERS = ['Çınar Kitabevi', 'Deniz Kırtasiye', 'Atlas Mobilya', 'Işık Elektrik', 'Yonca Kafe', 'Kuzey Spor', 'Mavi Tasarım'];
const PRODUCTS: [Text, number][] = [['Çalışma masası', 4850], ['Defter seti', 240], ['Masa lambası', 690], ['Kahve bardağı', 180], ['Sırt çantası', 1250]];
const RECENT: OrderStatus[] = ['preparing', 'shipped', 'preparing', 'preparing', 'shipped', 'cancelled', 'preparing'];

/** Kurgusal örnek veri. */
export const sampleOrders: Order[] = Array.from({ length: 23 }, (_, i) => {
  const [product, price] = PRODUCTS[(i * 2) % 5];
  const quantity = (i % 4) + 1;
  return {
    id: 1048 - i,
    customer: CUSTOMERS[(i * 3) % 7],
    product,
    quantity,
    total: price * quantity,
    status: RECENT[i] ?? (i % 6 === 0 ? 'cancelled' : i % 5 === 0 ? 'shipped' : 'delivered'),
    day: 24 - Math.floor(i / 2),
  };
});

const lower = (text: string) => text.toLocaleLowerCase('tr');

export function queryOrders(orders: Order[], query: OrderQuery) {
  const term = lower(query.search.trim());
  const found = orders.filter((o) => (!query.status || o.status === query.status) && lower(o.customer).includes(term));
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(query.page, pages);
  return { rows: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: found.length, page, pages };
}

export function requestUrl(query: OrderQuery): string {
  const parts = [query.search.trim() && `q=${query.search.trim()}`, query.status && `status=${query.status}`, `page=${query.page}`];
  return '/api/orders?' + parts.filter(Boolean).join('&');
}

export function advance(order: Order): Order {
  const next: Partial<Record<OrderStatus, OrderStatus>> = { preparing: 'shipped', shipped: 'delivered' };
  return { ...order, status: next[order.status] ?? order.status };
}

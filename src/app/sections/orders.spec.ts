import { advance, PAGE_SIZE, queryOrders, requestUrl, sampleOrders } from './orders';

describe('sipariş sorgusu', () => {
  it('sayfalar', () => {
    const last = queryOrders(sampleOrders, { search: '', status: '', page: 4 });
    expect(last.pages).toBe(4);
    expect(last.rows.length).toBe(sampleOrders.length - 3 * PAGE_SIZE);
  });

  it('Türkçe büyük harfle arar', () => {
    const { rows } = queryOrders(sampleOrders, { search: ' IŞIK ', status: '', page: 1 });
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((o) => o.customer === 'Işık Elektrik')).toBe(true);
  });

  it('sonuç azalınca geçerli son sayfaya döner', () => {
    expect(queryOrders(sampleOrders, { search: 'yok', status: '', page: 9 })).toMatchObject({ rows: [], page: 1, pages: 1 });
  });

  it('istek adresini filtrelerden üretir', () => {
    expect(requestUrl({ search: 'atlas', status: 'shipped', page: 2 })).toBe('/api/orders?q=atlas&status=shipped&page=2');
  });

  it('durumu sırayla ilerletir, iptali değiştirmez', () => {
    const order = sampleOrders[0];
    expect(advance(order).status).toBe('shipped');
    expect(advance(advance(advance(order))).status).toBe('delivered');
    expect(advance({ ...order, status: 'cancelled' }).status).toBe('cancelled');
  });
});

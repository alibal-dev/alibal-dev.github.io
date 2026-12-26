import { activity, approve, bestQuote, calibrationState, can, daysLeft, deliver, hoursUntil, menuFor, StockRequest, toggle, withdraw } from './rules';

describe('yönetim platformu kuralları', () => {
  it('uyarıyı yalnızca eşik ilk kez aşıldığında verir', () => {
    const first = withdraw({ level: 74, limit: 50, alert: false }, 36);
    expect(first).toEqual({ level: 38, limit: 50, alert: true });
    expect(withdraw(first, 5).alert).toBe(false);
    expect(() => withdraw(first, 99)).toThrow();
  });

  it('teklifte normalde fiyata, acilde süreye bakar', () => {
    const quotes = [{ supplier: 'A', price: 4, days: 1 }, { supplier: 'B', price: 3, days: 7 }];
    expect(bestQuote(quotes, false).supplier).toBe('B');
    expect(bestQuote(quotes, true).supplier).toBe('A');
  });

  it('talebi sırayla onaylar, eksik teslimde açık bırakır', () => {
    const start: StockRequest = { amount: 40, delivered: 0, status: 'manager' };
    const ready = approve(approve(start));
    expect(ready.status).toBe('approved');
    expect(() => approve(ready)).toThrow();
    const partial = deliver(ready, 25);
    expect(partial).toMatchObject({ delivered: 25, status: 'approved' });
    expect(deliver(partial, 30)).toMatchObject({ delivered: 40, status: 'done' });
  });

  it('kalibrasyon sınırlarını doğru ayırır', () => {
    expect([31, 30, 0, -1].map(calibrationState)).toEqual(['valid', 'soon', 'soon', 'overdue']);
    expect(daysLeft({ name: 'x', last: -10, period: 30 }, 5)).toBe(15);
  });

  it('aktivite yarı ömürde yarıya iner', () => {
    expect(activity(1000, 6, 6)).toBe(500);
    expect(activity(1000, 6, hoursUntil(1000, 200, 6))).toBeCloseTo(200);
  });

  it('görme yetkisi kalkınca düzenleme de kalkar', () => {
    const edit = toggle({}, 'Stok', 'edit');
    expect(can(edit, 'Stok', 'view')).toBe(true);
    expect(menuFor(toggle(edit, 'Stok', 'view'), ['Stok'])).toEqual([]);
  });
});

// Yönetim platformu örneklerini çalıştıran kurallar.
// "#" ile ayrılan bölümler sayfada aynen gösterilir (bkz. rules.source.ts).
export interface Stock { level: number; limit: number; alert: boolean }
export interface Quote { supplier: string; price: number; days: number }
export type Status = 'manager' | 'depot' | 'approved' | 'done' | 'rejected';
export interface StockRequest { amount: number; delivered: number; status: Status }
export interface Device { name: string; last: number; period: number }
export type CalibrationState = 'valid' | 'soon' | 'overdue';
export type Action = 'view' | 'edit';
export type Grants = Record<string, Action[]>;

// # purchase
export function withdraw(stock: Stock, amount: number): Stock {
  if (amount > stock.level) throw new Error('Not enough stock');
  const level = stock.level - amount;
  const wasSafe = stock.level >= stock.limit;
  return { ...stock, level, alert: wasSafe && level < stock.limit };
}

export function bestQuote(quotes: Quote[], urgent: boolean): Quote {
  const score = (q: Quote) => (urgent ? q.days : q.price);
  return quotes.reduce((a, b) => (score(b) < score(a) ? b : a));
}

export function receive(stock: Stock, amount: number): Stock {
  return { ...stock, level: stock.level + amount, alert: false };
}

// # request
export function approve(request: StockRequest): StockRequest {
  if (request.status === 'manager')
    return { ...request, status: 'depot' };
  if (request.status === 'depot')
    return { ...request, status: 'approved' };
  throw new Error('Request is not waiting for approval');
}

export function deliver(request: StockRequest, inDepot: number) {
  const missing = request.amount - request.delivered;
  const delivered = request.delivered + Math.min(missing, inDepot);
  const status: Status =
    delivered === request.amount ? 'done' : 'approved';
  return { ...request, delivered, status };
}

// # device
export function daysLeft(device: Device, today: number): number {
  return device.last + device.period - today;
}

export function calibrationState(left: number): CalibrationState {
  if (left < 0) return 'overdue';
  if (left <= 30) return 'soon';
  return 'valid';
}

export function calibrate(device: Device, today: number): Device {
  return { ...device, last: today };
}

// # nuclear
export function activity(start: number, halfLife: number, hours: number) {
  return start * 2 ** (-hours / halfLife);
}

export function hoursUntil(start: number, target: number, halfLife: number) {
  return halfLife * Math.log2(start / target);
}

// # access
export function can(grants: Grants, module: string, action: Action) {
  return grants[module]?.includes(action) ?? false;
}

export function menuFor(grants: Grants, modules: string[]): string[] {
  return modules.filter(module => can(grants, module, 'view'));
}

export function toggle(grants: Grants, module: string, action: Action) {
  const removing = can(grants, module, action);
  // Editing requires viewing, so the two change together.
  const next: Action[] = action === 'view'
    ? (removing ? [] : ['view'])
    : (removing ? ['view'] : ['view', 'edit']);
  return { ...grants, [module]: next };
}

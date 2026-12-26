import type { Text } from '../core/i18n';

export type FeatureId = 'auth' | 'limit' | 'balance' | 'health' | 'stream';
export type ServiceId = 'orders' | 'users' | 'ai';
export interface Server { id: string; service: ServiceId; name: Text }
export interface GatewayRequest { client: number; service: ServiceId; validToken: boolean; time: number }
export interface Outcome { status: 200 | 401 | 429 | 502 | 503; server: Server | null; note: Text }
export interface GatewayState { features: Record<FeatureId, boolean>; down: ReadonlySet<string> }

export const servers: Server[] = [
  { id: 'orders-1', service: 'orders', name: 'Sipariş 1' },
  { id: 'orders-2', service: 'orders', name: 'Sipariş 2' },
  { id: 'users-1', service: 'users', name: 'Kullanıcı' },
  { id: 'ai-1', service: 'ai', name: 'Yapay zekâ' },
];
export const paths: Record<ServiceId, string> = { orders: '/api/orders', users: '/api/users', ai: '/api/chat' };
export const LIMIT = 4;
export const WINDOW = 3;

/** Bir gateway'in istek başına verdiği kararların sadeleştirilmiş modeli. */
export class GatewaySim {
  private turn = 0;
  private readonly windows = new Map<number, { index: number; count: number }>();

  decide(request: GatewayRequest, { features, down }: GatewayState): Outcome {
    if (features.auth && !request.validToken) return { status: 401, server: null, note: 'oturum geçersiz' };
    if (features.limit && this.overLimit(request)) return { status: 429, server: null, note: 'sınır aşıldı' };

    let pool = servers.filter((s) => s.service === request.service);
    if (features.health) pool = pool.filter((s) => !down.has(s.id));
    if (!pool.length) return { status: 503, server: null, note: 'sağlıklı sunucu yok' };

    const server = features.balance ? pool[this.turn++ % pool.length] : pool[0];
    if (down.has(server.id)) return { status: 502, server, note: '{server} yanıt vermedi' };
    return { status: 200, server, note: request.validToken ? '{server}' : '{server}, denetimsiz geçti' };
  }

  private overLimit({ client, time }: GatewayRequest): boolean {
    const index = Math.floor(time / WINDOW);
    const current = this.windows.get(client);
    const count = current?.index === index ? current.count + 1 : 1;
    this.windows.set(client, { index, count });
    return count > LIMIT;
  }
}

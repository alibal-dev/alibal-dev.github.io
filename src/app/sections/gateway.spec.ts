import { GatewayRequest, GatewaySim, GatewayState, LIMIT, WINDOW } from './gateway.sim';

const state = (off: string[] = [], down: string[] = []): GatewayState => ({
  features: { auth: !off.includes('auth'), limit: !off.includes('limit'), balance: !off.includes('balance'), health: !off.includes('health'), stream: true },
  down: new Set(down),
});
const request = (extra: Partial<GatewayRequest> = {}): GatewayRequest => ({ client: 0, service: 'orders', validToken: true, time: 0, ...extra });

describe('gateway simülasyonu', () => {
  it('yükü sunuculara sırayla dağıtır, kapalıyken hep ilkini kullanır', () => {
    const sim = new GatewaySim();
    expect([0, 1, 2].map(() => sim.decide(request(), state()).server?.id)).toEqual(['orders-1', 'orders-2', 'orders-1']);
    expect([0, 1].map(() => sim.decide(request({ client: 1 }), state(['balance'])).server?.id)).toEqual(['orders-1', 'orders-1']);
  });

  it('geçersiz oturumu yalnızca doğrulama açıkken durdurur', () => {
    const sim = new GatewaySim();
    expect(sim.decide(request({ validToken: false }), state()).status).toBe(401);
    expect(sim.decide(request({ validToken: false }), state(['auth'])).status).toBe(200);
  });

  it('sınırı istemci başına uygular ve yeni pencerede sıfırlar', () => {
    const sim = new GatewaySim();
    for (let i = 0; i < LIMIT; i++) expect(sim.decide(request(), state()).status).toBe(200);
    expect(sim.decide(request(), state()).status).toBe(429);
    expect(sim.decide(request({ client: 1 }), state()).status).toBe(200);
    expect(sim.decide(request({ time: WINDOW }), state()).status).toBe(200);
  });

  it('sağlık kontrolü duran sunucuyu atlar', () => {
    const sim = new GatewaySim();
    expect([0, 1].map(() => sim.decide(request(), state([], ['orders-1'])).server?.id)).toEqual(['orders-2', 'orders-2']);
    expect(sim.decide(request({ service: 'ai' }), state([], ['ai-1'])).status).toBe(503);
    expect(sim.decide(request({ client: 2 }), state(['health', 'balance'], ['orders-1'])).status).toBe(502);
  });
});

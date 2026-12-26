import { Component, computed, signal } from '@angular/core';
import { Reveal } from '../core/reveal';
import { InfoNote } from './info-note';
import { advance, Order, OrderStatus, queryOrders, requestUrl, sampleOrders, statusLabels } from './orders';

@Component({
  selector: 'app-order-demo',
  imports: [Reveal, InfoNote],
  templateUrl: './order-demo.html',
  styleUrl: './order-demo.css',
})
export class OrderDemo {
  protected readonly labels = statusLabels;
  protected readonly statuses = Object.keys(statusLabels) as OrderStatus[];
  protected readonly steps: OrderStatus[] = ['preparing', 'shipped', 'delivered'];
  private readonly orders = signal(sampleOrders);
  private readonly search = signal('');
  private readonly status = signal<OrderStatus | ''>('');
  private readonly page = signal(1);
  private readonly selectedId = signal(sampleOrders[0].id);
  protected readonly liveId = signal(0);
  protected readonly message = signal('SignalR: güncelleme bekleniyor');

  protected readonly result = computed(() =>
    queryOrders(this.orders(), { search: this.search(), status: this.status(), page: this.page() }),
  );
  protected readonly url = computed(() =>
    requestUrl({ search: this.search(), status: this.status(), page: this.result().page }),
  );
  protected readonly selected = computed(() => this.orders().find((o) => o.id === this.selectedId())!);

  protected filter(event: Event, field: 'search' | 'status'): void {
    const value = (event.target as HTMLInputElement).value;
    if (field === 'search') this.search.set(value);
    else this.status.set(value as OrderStatus | '');
    this.page.set(1);
  }

  protected go(step: number): void {
    this.page.set(this.result().page + step);
  }

  protected open(order: Order): void {
    this.selectedId.set(order.id);
    this.liveId.set(0);
  }

  protected push(): void {
    const waiting = (o: Order) => o.status === 'preparing' || o.status === 'shipped';
    const order = this.result().rows.find(waiting) ?? this.orders().find(waiting);
    if (!order) return this.message.set('SignalR: bekleyen sipariş kalmadı');
    const updated = advance(order);
    this.orders.update((all) => all.map((o) => (o.id === order.id ? updated : o)));
    this.selectedId.set(order.id);
    this.liveId.set(order.id);
    this.message.set(`SignalR: ${order.id} numaralı sipariş güncellendi, yeni durum: ${statusLabels[updated.status]}`);
  }

  protected price(value: number): string {
    return `${value.toLocaleString('tr-TR')} TL`;
  }

  protected reached(step: OrderStatus): boolean {
    return this.steps.indexOf(step) <= this.steps.indexOf(this.selected().status);
  }
}

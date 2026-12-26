import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { reducedMotion } from '../core/browser';
import { FlowCode } from './flow-code';

const CRITICAL = 30;
const START = [82, 64, 91, 56, 73];
/** Akışın adımları ve ekranda kalma süreleri (ms). */
const STEPS = [
  { text: 'Stoklar yeterli', time: 1700 },
  { text: 'Bir ürün kritik seviyenin altına indi', time: 1900 },
  { text: 'Depo talep oluşturdu', time: 2000 },
  { text: 'Talep onaylandı', time: 1700 },
  { text: 'Ürün depoya ulaştı', time: 1900 },
];

/** Bakıma kalan sürenin oranı; 1 bakımın yeni yapıldığı an. */
const CARE = [1, 0.7, 0.45, 0.18];

/** Yönetim platformunun gerçek ekranı değil, ne yaptığını anlatan küçük temsili akış. */
@Component({
  selector: 'app-platform-flow',
  imports: [FlowCode],
  template: `
    <div class="modules">
    <div>
    <div class="flow" [attr.data-step]="step()">
      <section aria-label="Stok">
        <h3>Stok</h3>
        <div class="bars">
          @for (level of levels(); track $index) {
            <button type="button" [class.low]="level < 30" [style.--v]="level / 100" [attr.aria-label]="'Ürün ' + ($index + 1) + ', doluluk yüzde ' + level + '. Stoğunu düşür'" (click)="drain($index)"><i></i></button>
          }
          <span class="limit" aria-hidden="true"></span>
        </div>
      </section>
      <span class="wire" aria-hidden="true"><i></i></span>
      <section aria-label="Talep">
        <h3>Talep</h3>
        <div class="desk" aria-hidden="true">
          <span class="none">Bekleyen talep yok</span>
          <div class="slip"><b></b><s></s><s></s><em>{{ step() >= 3 ? 'Onaylandı' : 'Beklemede' }}</em>
            <svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" pathLength="1" /><path d="m12 21 6 6 11-13" pathLength="1" /></svg></div>
        </div>
      </section>
    </div>
    <p class="say-line">@for (s of [step()]; track s) {<span animate.enter="say">{{ steps[s].text }}</span>}</p>
    </div>
    <div>
      <section aria-label="Cihaz bakımı">
        <h3>Cihaz bakımı</h3>
        <div class="dial" aria-hidden="true">
          <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" pathLength="1" /><circle class="value" cx="50" cy="50" r="42" pathLength="1" [style.--v]="care()" [class.low]="care() < 0.3" /></svg>
          <span><b>{{ days() }}</b>gün kaldı</span>
        </div>
      </section>
    <p class="say-line">@for (s of [careText()]; track s) {<span animate.enter="say">{{ s }}</span>}</p>
    </div>
    </div>
    <app-flow-code [step]="step()" />
    <div class="foot">
      <p class="mute sm">Ekranlar ve kod temsilidir, bu site için hazırlandı. Bir ürüne tıklarsan stoğu düşer.</p>
      <button class="btn" type="button" (click)="toggle()">{{ running() ? 'Duraklat' : 'Oynat' }}</button>
    </div>
  `,
  styleUrl: './platform-flow.css',
})
export class PlatformFlow {
  protected readonly steps = STEPS;
  protected readonly step = signal(0);
  protected readonly levels = signal([...START]);
  protected readonly running = signal(true);
  /** Cihaz bakımı stok ve talepten bağımsızdır, kendi zamanlamasıyla ilerler. */
  private readonly careStep = signal(0);
  protected readonly care = computed(() => CARE[this.careStep()]);
  protected readonly careText = computed(() => (this.care() === 1 ? 'Bakım yapıldı' : this.care() < 0.3 ? 'Bakım zamanı yaklaşıyor' : 'Sonraki bakım planlı'));
  protected readonly days = computed(() => Math.round(this.care() * 90));

  private item = 1;
  private visible = false;
  private timer = 0;
  private careTimer = 0;

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      if (reducedMotion()) this.running.set(false);
      const seen = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        this.plan();
        this.planCare();
      });
      seen.observe(host);
      destroy.onDestroy(() => {
        seen.disconnect();
        clearTimeout(this.timer);
        clearInterval(this.careTimer);
      });
    });
  }

  protected toggle(): void {
    this.running.update((on) => !on);
    this.plan();
    this.planCare();
  }

  protected drain(index: number): void {
    this.levels.set([...START]);
    this.item = index;
    this.go(1);
    this.plan();
  }

  private go(step: number): void {
    this.step.set(step);
    if (step === 0) this.item = (this.item + 2) % START.length;
    if (step === 1) this.fill(CRITICAL - 14);
    if (step === 4) this.fill(96);
  }

  private fill(level: number): void {
    this.levels.update((all) => all.map((v, i) => (i === this.item ? level : v)));
  }

  private planCare(): void {
    clearInterval(this.careTimer);
    if (!this.running() || !this.visible) return;
    this.careTimer = window.setInterval(() => this.careStep.update((n) => (n + 1) % CARE.length), 2600);
  }

  private plan(): void {
    clearTimeout(this.timer);
    if (!this.running() || !this.visible) return;
    this.timer = window.setTimeout(() => {
      this.go((this.step() + 1) % STEPS.length);
      this.plan();
    }, STEPS[this.step()].time);
  }
}

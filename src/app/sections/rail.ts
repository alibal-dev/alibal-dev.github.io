import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ActiveSection } from '../core/active-section';
import { I18n, Text } from '../core/i18n';

const SECTIONS: { id: string; label: Text }[] = [
  { id: 'experience', label: 'Deneyim' },
  { id: 'project', label: 'Öne çıkan projeler' },
  { id: 'labs', label: 'Teknik denemeler' },
  { id: 'cases', label: 'Çözdüğüm problemler' },
  { id: 'design', label: 'Tasarım denemeleri' },
  { id: 'about', label: 'Hakkımda' },
  { id: 'contact', label: 'İletişim' },
];
/** Karenin boyu; yol bunun kadar kısadır. */
const THUMB = 17;

/** Geniş ekranda kaydırma çubuğunun yerini alır. Tarayıcının çubuğunu aynı koşulla styles.css gizler. */
@Component({
  selector: 'app-rail',
  imports: [RouterLink],
  template: `
    <div class="track" (pointerdown)="jump($event)"><i></i></div>
    @for (s of stops(); track s.id) {
      <a [routerLink]="i18n.home" [fragment]="s.id" [style.--s]="s.at" [class.past]="s.at <= progress()" [class.on]="s.id === active()" [attr.aria-label]="t(s.label)"><span>{{ t(s.label) }}</span></a>
    }
    <div class="thumb" role="slider" tabindex="0" aria-orientation="vertical" [class.held]="held()" [attr.aria-label]="t('Sayfada ilerle')" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="percent()" [attr.aria-valuetext]="name()"
      (pointerdown)="grab($event)" (pointermove)="drag($event)" (pointerup)="drop()" (pointercancel)="drop()" (lostpointercapture)="drop()">
      <s></s>
      @for (id of [active()]; track id) {<u animate.enter="pulse"></u>}
      <b></b>
      @if (held()) {<span animate.enter="pop">{{ name() }}</span>}
    </div>
  `,
  styles: `
    :host { --p: 0; --v: 0; display: none; position: fixed; z-index: 30; left: 17px; top: 100px; bottom: 32px; width: 37px; transition: opacity .5s; }
    :host-context(.intro) { opacity: 0; }
    @media (min-width: 1300px) and (hover: hover) and (pointer: fine) { :host { display: block; } }
    .track { position: absolute; inset: 0; cursor: pointer; }
    .track::before, .track i { content: ''; position: absolute; left: 17px; top: 0; bottom: 0; width: 3px; border-radius: 2px; background: var(--mark); transition: background-color .9s var(--ease), width .25s, left .25s; }
    .track::before { opacity: .25; }
    .track i { transform: scaleY(var(--p)); transform-origin: top; }
    :host(:hover) .track::before, :host(:hover) .track i { left: 16px; width: 5px; }

    /* Bölüm durakları */
    a { position: absolute; left: 6px; top: calc(var(--s) * (100% - 17px) - 4px); display: grid; place-items: center; width: 25px; height: 25px; }
    a::before { content: ''; width: 9px; height: 9px; border: 2px solid var(--mark); border-radius: 2px; background: var(--page); rotate: 45deg; transition: background-color .5s, border-color .9s var(--ease), scale .3s cubic-bezier(.2, 1.6, .4, 1); }
    a.past::before { background: var(--mark); }
    a:hover::before, a.on::before { scale: 1.45; }
    span { position: absolute; left: 34px; padding: 5px 12px; border-radius: 6px; background: var(--ink); color: var(--page); font-size: 14.5px; font-weight: 580; white-space: nowrap; pointer-events: none; }
    a span { opacity: 0; transform: translateX(-10px); transition: opacity .2s, transform .3s var(--ease); }
    a:is(:hover, :focus-visible) span { opacity: 1; transform: none; }

    /* Sürüklenen kare; hareket ederken arkasında ışık izi kalır */
    .thumb { position: absolute; left: 6px; top: calc(var(--p) * (100% - 17px) - 4px); display: grid; place-items: center; width: 25px; height: 25px; cursor: grab; touch-action: none; }
    .thumb.held { cursor: grabbing; }
    b { width: 17px; height: 17px; border-radius: 4px; background: var(--mark); rotate: calc(var(--p) * 1080deg); transition: background-color .9s var(--ease), scale .3s cubic-bezier(.2, 1.6, .4, 1); box-shadow: 0 0 0 3px var(--page), 0 0 calc(6px + var(--glow, 0) * 22px) calc(var(--glow, 0) * 6px) var(--mark); }
    .thumb:hover b { scale: 1.2; }
    .held b { scale: 1.4; }
    s { position: absolute; left: 9px; top: 12px; width: 7px; height: 120px; border-radius: 4px; background: linear-gradient(var(--mark), transparent); opacity: .75; transform: scaleY(calc(var(--v) * -1)); transform-origin: top; }
    u { position: absolute; inset: 0; border: 2px solid var(--mark); border-radius: 50%; opacity: 0; }
    .pulse { animation: pulse .9s var(--ease); }
    .pop { animation: pop .3s cubic-bezier(.2, 1.4, .4, 1); }
    @keyframes pulse { from { opacity: 1; scale: .5; } to { opacity: 0; scale: 2.6; } }
    @keyframes pop { from { opacity: 0; transform: translateX(-12px); } }
  `,
})
export class Rail {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly active = inject(ActiveSection).id;
  protected readonly stops = signal<{ id: string; label: Text; at: number }[]>([]);
  protected readonly held = signal(false);
  protected readonly progress = signal(0);
  protected readonly percent = computed(() => Math.round(this.progress() * 100));
  protected readonly name = computed(() => {
    const section = SECTIONS.find((s) => s.id === this.active());
    return section ? this.t(section.label) : 'Ali Bal';
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private max = 1;
  /** Kareyi tuttuğumuz nokta ile karenin tepesi arasındaki fark. */
  private grip = 0;

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      let frame = 0;
      let last = scrollY;
      let speed = 0;
      const step = () => {
        const y = scrollY;
        speed += ((y - last) / 60 - speed) * 0.25;
        last = y;
        const still = Math.abs(speed) < 0.01;
        const p = Math.min(1, Math.max(0, y / this.max));
        const v = still ? 0 : Math.max(-1, Math.min(1, speed));
        this.host.style.setProperty('--p', p.toFixed(4));
        this.host.style.setProperty('--v', v.toFixed(3));
        this.host.style.setProperty('--glow', (this.held() ? 1 : Math.abs(v)).toFixed(3));
        this.progress.set(p);
        frame = still ? 0 : requestAnimationFrame(step);
      };
      const wake = () => (frame ||= requestAnimationFrame(step));
      const measure = () => {
        this.max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        this.stops.set(
          SECTIONS.flatMap((s) => {
            const el = document.getElementById(s.id);
            return el ? [{ ...s, at: Math.min(1, Math.max(0, (el.getBoundingClientRect().top + scrollY - 84) / this.max)) }] : [];
          }),
        );
        wake();
      };
      measure();
      addEventListener('scroll', wake, { passive: true });
      addEventListener('resize', measure);
      const size = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
      size?.observe(document.body);
      destroy.onDestroy(() => {
        cancelAnimationFrame(frame);
        removeEventListener('scroll', wake);
        removeEventListener('resize', measure);
        size?.disconnect();
      });
    });
  }

  protected grab(event: PointerEvent): void {
    if (event.button) return;
    event.preventDefault();
    const thumb = event.currentTarget as HTMLElement;
    thumb.setPointerCapture(event.pointerId);
    this.grip = event.clientY - thumb.getBoundingClientRect().top - 4;
    this.held.set(true);
  }

  protected drag(event: PointerEvent): void {
    if (this.held()) scrollTo({ top: this.toScroll(event.clientY - this.grip), behavior: 'instant' });
  }

  protected drop(): void {
    this.held.set(false);
    // Işığın sönmesi için son bir kare çizdirir.
    this.host.style.setProperty('--glow', '0');
  }

  protected jump(event: PointerEvent): void {
    if (!event.button) scrollTo({ top: this.toScroll(event.clientY - THUMB / 2) });
  }

  private toScroll(y: number): number {
    const box = this.host.getBoundingClientRect();
    return Math.min(1, Math.max(0, (y - box.top) / (box.height - THUMB))) * this.max;
  }
}

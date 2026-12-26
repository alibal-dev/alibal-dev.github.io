import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, input, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { FoldId, FoldStore } from '../core/fold-store';

/** Bölümün katlanan gövdesi. Düğmesi aynı kimliği taşıyan `app-passage` içindedir. */
@Component({
  selector: 'app-fold',
  host: { '[id]': "'fold-' + name()", '[class.folded]': 'folded()', '[class.moving]': 'moving()' },
  template: `<div><ng-content /></div>`,
  styles: `
    :host { display: grid; grid-template: 1fr / minmax(0, 1fr); }
    :host(.folded) { grid-template-rows: 0fr; visibility: hidden; }
    :host(.moving) { transition: grid-template-rows .55s cubic-bezier(.4, 0, .1, 1), visibility .55s; }
    div { min-height: 0; transition: opacity .35s; }
    /* clip, kaydırma animasyonlarını bozmaz; açık bölümde taşan ayrıntılar kesilmez. */
    :host(:is(.folded, .moving)) div { overflow: clip; }
    :host(.folded) div { opacity: 0; }
  `,
})
export class Fold {
  readonly name = input.required<FoldId>();
  private readonly store = inject(FoldStore);
  protected readonly folded = computed(() => this.store.isFolded(this.name()));
  protected readonly moving = signal(false);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const router = inject(Router);
    const destroy = inject(DestroyRef);
    let timer = 0;
    let before: boolean | undefined;
    effect(() => {
      const folded = this.folded();
      if (before !== undefined && before !== folded && this.store.animate()) {
        this.moving.set(true);
        clearTimeout(timer);
        timer = window.setTimeout(() => this.moving.set(false), 600);
      }
      before = folded;
    });
    afterNextRender(() => {
      // Bağlantı katlanmış bölümün içini gösteriyorsa bölüm açılır.
      const reach = () => {
        const target = document.getElementById(location.hash.slice(1));
        if (!target || !host.contains(target) || !this.folded()) return false;
        this.store.open(this.name());
        return true;
      };
      // Alt bileşenler sayfadan önce hazır olur, bu yüzden kayıtlı seçimi ilk hazır olan panel okur.
      this.store.restore();
      if (reach()) setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView?.());
      const sub = router.events.subscribe((e) => e instanceof NavigationEnd && reach());
      destroy.onDestroy(() => {
        sub.unsubscribe();
        clearTimeout(timer);
      });
    });
  }
}

import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';
import { onceVisible } from './browser';

/** Öğeyi ekrana girince yumuşakça gösterir. JavaScript yoksa öğe zaten görünür. */
@Directive({ selector: '[appReveal]', host: { class: 'rv' } })
export class Reveal {
  constructor() {
    const el: HTMLElement = inject(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => destroy.onDestroy(onceVisible(el, () => el.classList.add('in'), 0.08)));
  }
}

import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, input, signal, untracked } from '@angular/core';
import { I18n } from '../../core/i18n';
import { onceVisible, reducedMotion } from '../../core/browser';
import { highlight, typeTokens } from '../../core/highlight';
import { Typewriter } from '../../core/typewriter';
import { RunButton } from '../run-button';

/** Kodu canlı yazar, `marks` içindeki metinleri barındıran satırları yakar. */
@Component({
  selector: 'app-code-panel',
  imports: [RunButton],
  template: `<div class="bar"><span>rules.ts</span><app-run-button [busy]="writer.writing()" (run)="writer.toggle(code())" /></div><pre tabindex="0" [attr.aria-label]="t('Örneği çalıştıran kod')"><span aria-hidden="true">@for (on of lit(); track $index) {<i class="hit" [class.on]="on && done()" [style.--l]="$index"></i>}</span><code class="sr">{{ code() }}</code><code aria-hidden="true">@for (t of tokens(); track $index) {<span [class]="t.kind">{{ t.text }}</span>@if (t.caret && !done()) {<i class="caret"></i>}<span class="off">{{ t.hidden }}</span>}</code></pre>`,
  styles: `
    :host { display: grid; grid-template: auto 1fr / minmax(0, 1fr); min-width: 0; }
    .bar { display: flex; align-items: center; justify-content: space-between; padding: 4px 10px 4px 22px; border-bottom: 1px solid #ffffff24; background: var(--code); color: #a9b8c8; font: 500 14px var(--mono); }
    .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: pre; }
    pre { position: relative; padding: 20px 0; overflow-x: auto; background: var(--code); color: #e8eaee; font: 13.5px/1.7 var(--mono); font-variant-ligatures: none; }
    code:not(.sr) { position: relative; display: block; width: max-content; padding-inline: 22px; }
    .keyword { color: #b9a9ff; }
    .call { color: #ff9db5; }
    .text { color: #8ed2f8; }
    .off { visibility: hidden; }
    .caret { display: inline-block; width: 8px; height: 1.2em; margin-right: -8px; vertical-align: -.25em; background: #ffc766; }
    .hit { position: absolute; left: 0; right: 0; top: calc(20px + var(--l) * 1.7em); height: 1.7em; border-left: 4px solid #ffc766; background: #ffc7662b; opacity: 0; transform: scaleX(.6); transform-origin: 0; transition: opacity .3s, transform .45s var(--ease); }
    .hit.on { opacity: 1; transform: none; }
    @media (max-width: 600px) { pre { font-size: 12.5px; } code:not(.sr) { padding-inline: 16px; } }
  `,
})
export class CodePanel {
  protected readonly t = inject(I18n).t;
  readonly code = input.required<string>();
  readonly marks = input<string[]>([]);
  protected readonly lit = computed(() => this.code().split('\n').map((line) => this.marks().some((m) => line.includes(m))));

  protected readonly writer = new Typewriter(190);
  private readonly source = computed(() => highlight(this.code()));
  protected readonly tokens = computed(() => typeTokens(this.source(), this.writer.typed()));
  protected readonly done = computed(() => this.writer.typed() >= this.code().length);
  private readonly started = signal(false);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (reducedMotion() || typeof IntersectionObserver === 'undefined') return;
      this.writer.typed.set(0);
      destroy.onDestroy(onceVisible(host, () => this.started.set(true), 0.2));
    });
    effect(() => {
      const code = this.code();
      if (this.started()) untracked(() => this.writer.start(code));
    });
    destroy.onDestroy(() => this.writer.stop());
  }
}

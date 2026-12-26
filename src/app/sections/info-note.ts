import { Component, input, signal } from '@angular/core';

let count = 0;

/** Bölümün amacını açıklayan, isteğe bağlı açılan kısa not. */
@Component({
  selector: 'app-info-note',
  template: `
    <button type="button" [attr.aria-expanded]="open()" [attr.aria-controls]="id" (click)="open.set(!open())">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" /><path d="M12 11v6M12 7.2v.1" /></svg>{{ label() }}
    </button>
    <div class="fold" [class.open]="open()" [id]="id"><div><div class="text"><ng-content /></div></div></div>
  `,
  styles: `
    :host { display: block; margin-top: 16px; }
    button { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0; border: 0; background: none; font-weight: 580; font-size: 16px; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .25em; cursor: pointer; }
    button:hover { text-decoration-thickness: 2px; }
    svg { width: 22px; height: 22px; fill: none; stroke: var(--api); stroke-width: 2; stroke-linecap: round; transition: rotate .4s var(--ease); }
    [aria-expanded='true'] svg { rotate: 360deg; }
    .fold { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows .35s var(--ease), visibility .35s; }
    .fold.open { grid-template-rows: 1fr; visibility: visible; }
    .fold > div { min-height: 0; overflow: hidden; }
    .text { display: grid; gap: 10px; max-width: 68ch; margin-top: 6px; padding: 18px 22px; border-radius: 8px; background: var(--soft); font-size: 16px; }
  `,
})
export class InfoNote {
  readonly label = input.required<string>();
  protected readonly id = `bilgi-${++count}`;
  protected readonly open = signal(false);
}

import { Component, inject, input, output } from '@angular/core';
import { I18n } from '../core/i18n';

/** Kod başlığındaki düğme: üçgen kodu baştan yazar, kare yazmayı durdurur. */
@Component({
  selector: 'app-run-button',
  template: `
    <button type="button" [class.busy]="busy()" [attr.aria-label]="t(busy() ? 'Durdur' : 'Çalıştır')" [title]="t(busy() ? 'Durdur' : 'Çalıştır')" (click)="run.emit()">
      <svg viewBox="0 0 24 24" aria-hidden="true">@if (busy()) {<rect x="6" y="6" width="12" height="12" rx="2" />} @else {<path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5a.8.8 0 0 0-1.2.7z" />}</svg>
    </button>
  `,
  styles: `
    :host { display: block; }
    button { display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 8px; background: none; color: #7ee2a8; cursor: pointer; transition: background-color .2s, color .2s, scale .2s; }
    button:hover { background: #ffffff1c; }
    button:active { scale: .9; }
    .busy { color: #ff9db5; }
    svg { width: 22px; height: 22px; fill: currentColor; }
  `,
})
export class RunButton {
  protected readonly t = inject(I18n).t;
  readonly busy = input.required<boolean>();
  readonly run = output<void>();
}

import { PlatformLocation } from '@angular/common';
import { inject, Injectable, InjectionToken } from '@angular/core';
import * as en from '../content/portfolio.en';
import * as tr from '../content/portfolio.tr';
import { Text, texts } from '../content/texts.en';

export type Lang = 'tr' | 'en';
export type { Text };

/** Her dilin kendi adresi var. Sondaki eğik çizgi, statik sunucuda yönlendirme olmasın diye. */
export const homes: Record<Lang, string> = { tr: '/', en: '/en/' };

/** Dil adresten okunur. Dil değişince sayfa yeniden yüklendiği için ömrü boyunca sabittir. */
export const LANG = new InjectionToken<Lang>('LANG', {
  providedIn: 'root',
  factory: () => (/^\/en(\/|$)/.test(inject(PlatformLocation).pathname) ? 'en' : 'tr'),
});

@Injectable({ providedIn: 'root' })
export class I18n {
  readonly lang = inject(LANG);
  readonly home = homes[this.lang];
  readonly content = this.lang === 'en' ? en : tr;

  /** Metnin geçerli dildeki hâli. `{ad}` biçimindeki yerlere `values` yazılır. */
  readonly t = (text: Text, values: Record<string, string | number> = {}): string =>
    (this.lang === 'en' ? texts[text] : text).replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''));

  readonly number = (value: number, digits = 0): string =>
    value.toLocaleString(this.lang === 'en' ? 'en-US' : 'tr-TR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

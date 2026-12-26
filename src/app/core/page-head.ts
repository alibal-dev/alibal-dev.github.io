import { DOCUMENT } from '@angular/common';
import { inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { I18n, homes, Lang } from './i18n';

const SITE = 'https://alibal-dev.github.io';

/** Sayfa dilini, dil sürümlerinin bağlantılarını ve İngilizce sayfanın tanıtım bilgilerini yazar. */
export function setPageHead(): void {
  const doc = inject(DOCUMENT);
  const meta = inject(Meta);
  const { lang } = inject(I18n);
  doc.documentElement.lang = lang;

  if (!doc.head.querySelector('link[hreflang]')) {
    (['tr', 'en'] as Lang[]).forEach((code) => {
      const link = doc.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', code);
      link.setAttribute('href', SITE + homes[code]);
      doc.head.appendChild(link);
    });
  }

  if (lang === 'tr') return;
  meta.updateTag({ name: 'description', content: 'Ali Bal is a full-stack software developer who builds backends with C# and ASP.NET Core, and user interfaces with Angular and TypeScript.' });
  meta.updateTag({ property: 'og:title', content: 'Ali Bal | Full-stack Developer' });
  meta.updateTag({ property: 'og:description', content: 'Full-stack development with Angular, .NET and SQL Server.' });
  meta.updateTag({ property: 'og:locale', content: 'en_US' });
  meta.updateTag({ property: 'og:image', content: `${SITE}/og-en.png` });
  meta.updateTag({ property: 'og:image:alt', content: 'Ali Bal, full-stack software developer' });
}

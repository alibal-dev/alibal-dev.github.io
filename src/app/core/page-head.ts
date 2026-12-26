import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { I18n, Lang, PageId, pages } from './i18n';

const SITE = 'https://alibal-dev.github.io';

/** Sayfa dilini, asıl adresini, dil sürümlerini ve İngilizce sayfanın tanıtım bilgilerini yazar. */
@Injectable({ providedIn: 'root' })
export class PageHead {
  private readonly doc = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly lang = inject(I18n).lang;

  update(page: PageId): void {
    const { doc, meta, lang } = this;
    doc.documentElement.lang = lang;
    const url = SITE + pages[page][lang];
    this.link('canonical', url);
    (['tr', 'en'] as Lang[]).forEach((code) => this.link('alternate', SITE + pages[page][code], code));
    meta.updateTag({ property: 'og:url', content: url });

    if (lang === 'tr') return;
    meta.updateTag({ name: 'description', content: 'Ali Bal is a Full-Stack Developer who builds backends with C# and ASP.NET Core, and user interfaces with Angular and TypeScript.' });
    meta.updateTag({ property: 'og:title', content: 'Ali Bal | Full-Stack Developer' });
    meta.updateTag({ property: 'og:description', content: 'Full-stack development with Angular, .NET and SQL Server.' });
    meta.updateTag({ property: 'og:locale', content: 'en_US' });
    meta.updateTag({ property: 'og:image:alt', content: 'Ali Bal, Full-Stack Developer' });
  }

  private link(rel: string, href: string, lang?: Lang): void {
    const { head } = this.doc;
    let link = head.querySelector(`link[rel=${rel}]${lang ? `[hreflang=${lang}]` : ''}`);
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', rel);
      if (lang) link.setAttribute('hreflang', lang);
      head.appendChild(link);
    }
    link.setAttribute('href', href);
  }
}

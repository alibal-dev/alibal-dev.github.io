import { Component, inject, signal } from '@angular/core';
import { I18n, Text } from '../core/i18n';
import { site } from '../content/portfolio.tr';
import { Reveal } from '../core/reveal';
import { Fold } from './fold';
import { Passage } from './passage/passage';

@Component({
  selector: 'app-experience',
  imports: [Reveal, Fold, Passage],
  template: `
    <app-passage [name]="t('Deneyim')" path="/experience" emblem="api" fold="experience" />
    <app-fold name="experience">
    <div class="line">
      <div class="item" appReveal>
        <div><h3>{{ job.company }}</h3><p>{{ job.role }}</p><p class="mute">{{ job.period }}</p></div>
        <div class="work">@for (w of job.work; track w.title) {<div><h4>{{ w.title }}</h4><p>{{ w.text }}</p><p class="tech">{{ w.tech }}</p></div>}</div>
      </div>
      @for (group of groups; track group.title) {
        <div class="item" appReveal>
          <h3>{{ t(group.title) }}</h3>
          <dl>@for (e of group.entries; track e.period) {<dt>{{ e.place }}<span>{{ e.detail }}</span></dt><dd>{{ e.period }}</dd>}</dl>
        </div>
      }
    </div>
    </app-fold>
  `,
  styles: `
    :host { display: block; }
    .line { position: relative; margin-top: 44px; padding-left: 36px; }
    .line::before { content: ''; position: absolute; left: 6px; top: 8px; bottom: 0; width: 3px; background: linear-gradient(var(--ui), var(--api) 50%, var(--db)); transform-origin: top; }
    .item { position: relative; display: grid; grid-template-columns: 4fr 7fr; gap: 20px 56px; padding-bottom: 56px; }
    .item:last-child { padding-bottom: 8px; }
    .item::before { content: ''; position: absolute; left: -37px; top: 6px; width: 18px; height: 18px; border-radius: 4px; background: var(--page); border: 3px solid var(--api); transition: rotate .8s var(--ease) .2s, background-color .9s var(--ease); }
    .item.in::before { rotate: 135deg; }
    h3 { font-size: 25px; margin-bottom: 6px; }
    .work { display: grid; gap: 28px; }
    h4 { margin-bottom: 6px; font-size: 19px; letter-spacing: -.015em; }
    .work p { max-width: 66ch; }
    .work .tech { margin-top: 6px; color: var(--mute); font: 500 15px/1.5 'JetBrains Mono Variable', Consolas, monospace; }
    dl { display: grid; grid-template-columns: 1fr auto; gap: 14px 24px; }
    dt { font-weight: 600; }
    dt span { display: block; font-size: 16px; font-weight: 400; color: var(--mute); }
    dd { color: var(--mute); font-size: 16px; text-align: right; }
    @supports (animation-timeline: view()) {
      .line::before { animation: grow linear both; animation-timeline: view(); animation-range: entry 20% cover 62%; }
      @keyframes grow { from { transform: scaleY(0); } }
    }
    @media (max-width: 900px) { .item { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 600px) { .line { padding-left: 30px; } .item::before { left: -31px; } dl { grid-template-columns: 1fr; gap: 2px; } dd { text-align: left; margin-bottom: 12px; } }
  `,
})
export class Experience {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly job = this.i18n.content.job;
  protected readonly groups: { title: Text; entries: { place: string; detail: string; period: string }[] }[] = [
    { title: 'Stajlar', entries: this.i18n.content.internships },
    { title: 'Eğitim', entries: this.i18n.content.education },
  ];
}

@Component({
  selector: 'app-about',
  imports: [Reveal, Fold, Passage],
  template: `
    <app-passage [name]="t('Hakkımda')" path="/about" emblem="blocks" fold="about" />
    <app-fold name="about">
    <div class="bio" appReveal>
      <p>{{ t('2025’te Altınbaş Üniversitesi Bilgisayar Mühendisliği’nden mezun oldum. Öğrenciyken InterPacs ve MIA Teknoloji’de web ve mobil geliştirme stajları yaptım.') }}</p>
      <p>{{ t('Temmuz 2025’ten beri SoSmart Teknoloji’de web alanında full-stack çalışıyorum. Bir işin arayüzünde de, backend’inde de, veritabanında da görev alıyorum. Harici servis entegrasyonları ve SignalR ile gerçek zamanlı iletişim konularında da deneyimim var. Türkçe ana dilim, İngilizcem profesyonel çalışma yeterliliğinde.') }}</p>
    </div>
    <h3 appReveal>{{ t('Kullandığım teknolojiler') }}</h3>
    <table appReveal><tbody>
      @for (s of skills; track s.name) {<tr [style.--c]="s.color"><th scope="row">{{ s.name }}</th><td>{{ s.items }}</td></tr>}
    </tbody></table>
    </app-fold>
  `,
  styles: `
    :host { display: block; }
    table { width: 100%; margin-top: 20px; border-collapse: collapse; }
    th { width: 32%; padding: 18px 20px 18px 0; text-align: left; vertical-align: top; font-size: 19px; font-weight: 620; }
    td { padding: 19px 0; color: var(--mute); }
    :is(th, td) { border-top: 1px solid var(--rule); }
    th::before { content: ''; display: inline-block; width: 12px; height: 12px; margin-right: 12px; background: var(--c); transition: width .35s var(--ease); }
    tr:hover th::before { width: 34px; }
    .bio { display: grid; grid-template-columns: 1fr 1fr; gap: 20px 56px; margin-top: 28px; font-size: 18px; }
    h3 { margin-top: 64px; font-size: 25px; }
    @media (max-width: 760px) { .bio { grid-template-columns: minmax(0, 1fr); } }
    @media (max-width: 600px) { tr { display: block; padding: 14px 0; border-top: 1px solid var(--rule); } th, td { display: block; width: auto; padding: 0; border: 0; } td { padding-top: 4px; } }
  `,
})
export class About {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly skills = this.i18n.content.skills;
}

@Component({
  selector: 'app-contact',
  host: { class: 'navy' },
  template: `
    <div class="wrap">
      <h2>{{ t('İletişim') }}</h2>
      <p class="lead">{{ t('Bir pozisyon ya da proje hakkında konuşmak için bana e-posta gönderebilirsiniz.') }}</p>
      <a class="mail" #mail [href]="'mailto:' + site.email">{{ site.email }}</a>
      <div class="links"><button class="btn" type="button" (click)="copy(mail)">{{ copied() ? t('Kopyalandı') : t('Adresi kopyala') }}</button><a [href]="site.linkedin">LinkedIn<span>/ali-bal-dev</span></a><a [href]="site.github">GitHub<span>/alibal-dev</span></a><a [href]="site.cv.tr" download>{{ t('CV (Türkçe)') }}</a><a [href]="site.cv.en" download>CV (English)</a></div>
      <p class="msg" role="status">{{ message() }}</p>
    </div>
  `,
  styles: `
    /* Sayfanın sonu: ekranın yarısını geçer ki en altta seçili bölüm İletişim olsun. */
    :host { display: grid; align-items: center; min-height: 56svh; margin-top: clamp(84px, 11vw, 124px); padding-block: clamp(64px, 8vw, 96px); }
    .lead { color: #c3d0dd; }
    .mail { display: inline-block; margin: 22px 0 26px; font-size: clamp(23px, 4.6vw, 54px); font-weight: 640; letter-spacing: -.035em; line-height: 1.2; overflow-wrap: anywhere; text-decoration: none; background: linear-gradient(90deg, #ff7a9c, #ae9cff 50%, #6cc3f5) 0 100% / 100% 4px no-repeat; transition: background-size .5s var(--ease); }
    .mail:hover { background-size: 100% 12px; }
    .links a span { color: #a9b8c8; font: 15px var(--mono); }
    .msg { min-height: 1.6em; margin-top: 10px; font-size: 15px; color: #ffc766; }
  `,
})
export class Contact {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly site = site;
  protected readonly copied = signal(false);
  protected readonly message = signal('');

  protected async copy(mail: HTMLElement): Promise<void> {
    try {
      await navigator.clipboard.writeText(site.email);
      this.message.set('');
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      getSelection()?.selectAllChildren(mail);
      this.message.set(this.t('Adres seçildi, Ctrl+C ile kopyalayabilirsin.'));
    }
  }
}

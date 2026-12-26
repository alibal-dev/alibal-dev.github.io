import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { FoldStore } from './core/fold-store';
import { LANG } from './core/i18n';
import { CaseStudies } from './sections/case-studies';
import { CvMenu } from './sections/cv-menu';
import { TicketDemo } from './sections/ticket-demo';

describe('App', () => {
  it('menüdeki her bağlantının ana sayfada karşılığı var', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const shell = TestBed.createComponent(App);
    await shell.whenStable();
    const ids = [...(shell.nativeElement as HTMLElement).querySelectorAll('nav a')].map((a) => a.getAttribute('href')!.split('#')[1]).filter(Boolean);
    const home = (await RouterTestingHarness.create('/')).routeNativeElement!;
    expect(home.querySelector('h1')?.getAttribute('aria-label')).toBe('Ali Bal');
    expect(ids.length).toBe(6);
    ids.forEach((id) => expect(home.querySelector('#' + id)).not.toBeNull());
  });

  it('İngilizce sayfalarda Türkçe metin kalmaz', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), { provide: LANG, useValue: 'en' }] });
    const shell = TestBed.createComponent(App);
    await shell.whenStable();
    const harness = await RouterTestingHarness.create('/en');
    const texts = [shell.nativeElement.textContent as string];
    const tabs = [...harness.routeNativeElement!.querySelectorAll<HTMLInputElement>('input[name=platform-module]')];
    expect(tabs.length).toBe(5);
    for (const tab of tabs) {
      tab.click();
      await harness.fixture.whenStable();
      texts.push(harness.routeNativeElement!.textContent!);
    }
    // Özel adlar aynı kalır.
    const rest = texts.join(' ').replace(/Çınar Kitabevi|Deniz Kırtasiye|Işık Elektrik|Mavi Tasarım|Altınbaş/g, '');
    expect(rest.match(/\S*[çğıöşüÇĞİÖŞÜ]\S*/g)).toBeNull();
  });

  it('bölüm katlanır, içine giden bağlantı onu yeniden açar', async () => {
    localStorage.removeItem('folded');
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');
    const button = harness.routeNativeElement!.querySelector<HTMLButtonElement>('[aria-controls=fold-labs]')!;
    button.click();
    await harness.fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById('fold-labs')!.classList.contains('folded')).toBe(true);
    expect(localStorage.getItem('folded')).toBe('["labs"]');
    TestBed.inject(FoldStore).open('labs');
    await harness.fixture.whenStable();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    localStorage.removeItem('folded');
  });

  it('katlı bölümün içine doğrudan bağlantıyla gelinince yalnızca o bölüm açılır', async () => {
    localStorage.setItem('folded', '["labs","about"]');
    history.replaceState(null, '', '#gateway');
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');
    await harness.fixture.whenStable();
    const folded = (id: string) => document.getElementById(id)!.classList.contains('folded');
    expect([folded('fold-labs'), folded('fold-about')]).toEqual([false, true]);
    history.replaceState(null, '', location.pathname);
    localStorage.removeItem('folded');
  });

  it('vakanın ayrıntısı başlığa basınca açılır, bir diğeri açılınca kapanır', async () => {
    const fixture = TestBed.createComponent(CaseStudies);
    await fixture.whenStable();
    const buttons = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
    const state = () => buttons.map((b) => b.getAttribute('aria-expanded'));
    buttons[0].click();
    await fixture.whenStable();
    expect(state()).toEqual(['true', 'false', 'false', 'false']);
    buttons[2].click();
    await fixture.whenStable();
    expect(state()).toEqual(['false', 'false', 'true', 'false']);
  });

  it('tasarım sayfası iki dilde açılır, asıl adresini ve diğer dilini gösterir', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), { provide: LANG, useValue: 'en' }] });
    const shell = TestBed.createComponent(App);
    const page = (await RouterTestingHarness.create('/en/design')).routeNativeElement!;
    await shell.whenStable();
    expect(page.textContent).not.toMatch(/[çğıöşüÇĞİÖŞÜ]/);
    expect(document.head.querySelector('link[rel=canonical]')!.getAttribute('href')).toBe('https://alibal-dev.github.io/en/design/');
    expect((shell.nativeElement as HTMLElement).querySelector('.lang')!.getAttribute('href')).toBe('/tasarim/');
  });

  it('açılış oynatılamazsa içeriği gizli bırakmaz', async () => {
    document.documentElement.classList.add('intro');
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    await RouterTestingHarness.create('/');
    expect(document.documentElement.classList.contains('intro')).toBe(false);
  });

  it('CV butonu dili sorar, Escape ile kapanır', async () => {
    const fixture = TestBed.createComponent(CvMenu);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector('button')!.click();
    await fixture.whenStable();
    expect([...el.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['cv/Ali-Bal-CV-TR.pdf', 'cv/Ali-Bal-CV-EN.pdf']);
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();
    expect(el.querySelector('button')!.getAttribute('aria-expanded')).toBe('false');
  });

  it('bilet toplamını hesaplar ve ekran okuyucu tıklamasıyla bileti basar', async () => {
    const fixture = TestBed.createComponent(TicketDemo);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const seat = (id: string) => el.querySelector<HTMLButtonElement>(`[aria-label="Koltuk ${id}"]`)!;
    seat('A1').click();
    seat('D1').click();
    await fixture.whenStable();
    expect(el.querySelector('.total')?.textContent).toContain('1.100');
    el.querySelector<HTMLButtonElement>('.hold')!.click();
    await fixture.whenStable();
    expect(el.querySelector('.stub strong')?.textContent).toBe('A1 D1');
  });
});

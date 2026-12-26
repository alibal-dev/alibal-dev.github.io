import { LayerId } from '../core/layer-store';

/** Yayın ayarları. Değeri olmayan eylemler sitede hiç gösterilmez. */
export const site = {
  email: 'alibaldev@outlook.com',
  github: 'https://github.com/alibal-dev',
  linkedin: 'https://www.linkedin.com/in/ali-bal-dev/',
  /** public/cv içindeki dosyalar. Telefon numarası içermez. */
  cv: { tr: 'cv/Ali-Bal-CV-TR.pdf', en: 'cv/Ali-Bal-CV-EN.pdf' },
};

export interface CodeLayer {
  id: LayerId;
  label: string;
  color: string;
  title: string;
  text: string;
  code: string;
  outputTitle: string;
  output: string[];
}

export const codeLayers: CodeLayer[] = [
  {
    id: 'angular',
    label: 'Angular',
    color: 'var(--ui)',
    title: 'Listeyi İsteyen Ekran',
    text: 'Sayfa değiştiğinde yeni liste istenir. Önceki istek hâlâ sürüyorsa switchMap onu iptal eder.',
    code: `private http = inject(HttpClient);
page = signal(1);

orders = toSignal(
  toObservable(this.page).pipe(
    switchMap(page => this.http.get<Order[]>(
      '/api/orders', { params: { page } }))
  ), { initialValue: [] });`,
    outputTitle: 'Ekranda',
    output: ['1048  Çınar Kitabevi', '1047  Işık Elektrik', '1046  Mavi Tasarım'],
  },
  {
    id: 'dotnet',
    label: '.NET',
    color: 'var(--api)',
    title: 'İsteği Karşılayan API',
    text: 'Carter modülü adresi tanımlar. MediatR isteği ilgili sorguya iletir, API katmanında iş kuralı kalmaz.',
    code: `public class OrdersModule : ICarterModule
{
  public void AddRoutes(IEndpointRouteBuilder app) =>
    app.MapGet("/api/orders", async (
      [AsParameters] GetOrders query,
      ISender sender, CancellationToken ct) =>
        Results.Ok(await sender.Send(query, ct)));
}`,
    outputTitle: 'Yanıt',
    output: ['200 OK', '[{ "id": 1048, "title": "Çınar Kitabevi" },', ' { "id": 1047, "title": "Işık Elektrik" }, … ]'],
  },
  {
    id: 'efcore',
    label: 'EF Core',
    color: 'var(--api)',
    title: 'Veriyi Seçen Sorgu',
    text: 'Aktif siparişleri yeniden eskiye sıralar. Yalnızca istenen sayfayı ve ekranda gereken alanları çeker.',
    code: `return await db.Orders
  .Where(o => o.IsActive)
  .OrderByDescending(o => o.Id)
  .Skip((query.Page - 1) * 20)
  .Take(20)
  .Select(o => new OrderDto(o.Id, o.Title))
  .ToListAsync(ct);`,
    outputTitle: 'Çeviri',
    output: ['Where   → WHERE', 'Skip    → OFFSET', 'Take    → FETCH NEXT'],
  },
  {
    id: 'sql',
    label: 'SQL',
    color: 'var(--db)',
    title: 'Veritabanında Çalışan SQL',
    text: 'LINQ sorgusunun SQL Server’daki karşılığı. Sayfalama veritabanında yapılır, bütün tablo belleğe alınmaz.',
    code: `SELECT o.Id, o.Title
FROM Orders AS o
WHERE o.IsActive = 1
ORDER BY o.Id DESC
OFFSET @skip ROWS
FETCH NEXT 20 ROWS ONLY;`,
    outputTitle: 'Sonuç',
    output: ['Id    Title', '1048  Çınar Kitabevi', '1047  Işık Elektrik'],
  },
];

export const job = {
  company: 'SoSmart Teknoloji',
  role: 'Yazılım Geliştirme Uzman Yardımcısı',
  period: 'Temmuz 2025 – devam ediyor',
  work: [
    { title: 'Hastane Bilgi Yönetim Sistemi', text: 'Klinik ve idari modüller geliştirdim, üstlendiğim modüllerin backend’ini veritabanından API’ye kadar yazdım.', tech: 'C#, ASP.NET Core, SQL Server, CQRS, SignalR' },
    { title: 'API Gateway', text: 'İç yapay zekâ servislerine erişim sağlayan ve canlıda çalışan gateway’i tasarlayıp geliştirdim.', tech: '.NET 10, YARP, JWT' },
    { title: 'Web Arayüzü', text: 'İşe kurumsal arayüzler geliştirerek başladım, şu anda arayüz, backend ve veritabanında birlikte çalışıyorum.', tech: 'Angular, TypeScript, PrimeNG, RxJS' },
  ],
};

export const platform = {
  title: 'Web Tabanlı Yönetim Platformu',
  summary: 'Stok, talep, satın alma, cihaz takibi, nükleer tıp ve personel gibi modülleri tek yerde toplayan kişisel projem. Geliştirmeye devam ediyorum.',
  tech: 'Angular 22, TypeScript 6, PrimeNG 22, Tailwind CSS 4',
  modules: [
    { id: 'purchase', name: 'Stok ve Satın Alma', text: 'Biten ürün, uyarıdan teslimata kadar aynı zincirde ilerler.' },
    { id: 'request', name: 'Talep ve Onay', text: 'Birimler depodan malzeme ister. Onay sırası atlanamaz, eksik teslim edilen talep açık kalır.' },
    { id: 'device', name: 'Cihaz Takibi', text: 'Her cihazın kalibrasyon süresi izlenir, yaklaşan ve geciken cihazlar ayrılır.' },
    { id: 'nuclear', name: 'Nükleer Tıp', text: 'Radyoaktif malzeme rafta beklerken de azalır, stok saate göre hesaplanır.' },
    { id: 'access', name: 'Roller ve Yetkiler', text: 'Kullanıcının göreceği menü, rolüne verilen yetkilerden oluşur.' },
  ],
  parts: [
    { name: 'Ortak Bileşenler', color: 'var(--ui)', text: 'Ekranlarda yeniden kullanılabilen özel tablo, sekme ve tarih seçici bileşenleri yazdım.' },
    { name: 'Veri Yönetimi', color: 'var(--api)', text: 'Ortak verileri NgRx Signals ile yönettim. Mock veri ile REST API arasında yapılandırılabilir geçiş ekledim.' },
    { name: 'Backend ve Veritabanı', color: 'var(--db)', text: '.NET stok iş kurallarına, entegrasyon testlerine ve SQL Server veritabanının kurulmasına katkı sağladım.' },
  ],
};

export const internships = [
  { place: 'MIA Teknoloji', detail: 'Web geliştirme, .NET ve Angular', period: 'Haziran – Eylül 2024' },
  { place: 'MIA Teknoloji', detail: 'Mobil geliştirme, Flutter ve Dart', period: 'Temmuz – Ağustos 2023' },
  { place: 'InterPacs', detail: 'Web geliştirme, .NET', period: 'Ekim 2022 – Şubat 2023' },
];

export const education = [
  { place: 'Altınbaş Üniversitesi', detail: 'Bilgisayar Mühendisliği, lisans', period: '2021 – 2025' },
];

export const skills = [
  { name: 'Backend', color: 'var(--api)', items: 'C#, .NET 8/10, ASP.NET Core, Minimal API, Carter, CQRS, MediatR, FluentValidation' },
  { name: 'Veri Erişimi', color: 'var(--db)', items: 'EF Core, LINQ, SQL Server, T-SQL, Repository Pattern' },
  { name: 'Entegrasyon', color: 'var(--api)', items: 'REST, SOAP/WCF, SignalR, YARP, JWT, SSE' },
  { name: 'Frontend', color: 'var(--ui)', items: 'Angular, TypeScript, RxJS, PrimeNG' },
  { name: 'Araçlar', color: 'var(--mute)', items: 'Git, Azure DevOps Boards ve Repos, Postman, Claude Code, Codex, Antigravity' },
];

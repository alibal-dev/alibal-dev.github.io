import { LayerId } from '../core/layer-store';

/** Yayın ayarları. Değeri olmayan eylemler sitede hiç gösterilmez. */
export const site = {
  email: 'alibaldev@outlook.com',
  github: 'https://github.com/alibal-dev',
  linkedin: 'https://www.linkedin.com/in/ali-bal-dev/',
  /** PDF hazır olunca public/cv içine koyup yolu yaz: 'cv/ali-bal-tr.pdf' */
  cv: null as string | null,
  /** Sipariş uygulaması yayına çıkmadan site yayınlanacaksa false yap. */
  showPlannedProject: true,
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
    title: 'Listeyi isteyen ekran',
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
    title: 'İsteği karşılayan API',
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
    title: 'Veriyi seçen sorgu',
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
    title: 'Veritabanında çalışan SQL',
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
    {
      title: 'Hastane Bilgi Yönetim Sistemi',
      text: [
        'Modüler monolit yapısındaki HBYS’de C# ile klinik ve idari modüller geliştirdim. Üstlendiğim modüllerin backend sürecini baştan sona yürüttüm: SQL Server şemalarını tasarladım, iş kurallarını uyguladım, REST API’leri ASP.NET Core Minimal API ve Carter ile yazdım.',
        'Okuma ve yazma işlemlerini CQRS ve MediatR ile ayırdım, istek doğrulamasını FluentValidation ile ekledim. SOAP ve REST entegrasyonları üzerinde çalıştım, gerçek zamanlı iletişim için SignalR Hub’ları geliştirdim.',
      ],
    },
    {
      title: 'API Gateway',
      text: ['İç yapay zekâ servislerine erişim sağlayan ve canlıda çalışan API gateway’i .NET 10 ve YARP ile tasarlayıp geliştirdim. JWT doğrulama, istek sınırlandırma ve akışlı yanıt desteği ekledim.'],
    },
    {
      title: 'Web arayüzü',
      text: ['İşe frontend geliştirmeyle başladım. İlk dört ay Angular, TypeScript ve PrimeNG ile kurumsal arayüzler geliştirdim, RxJS ile REST API entegrasyonlarında görev aldım. Şu anda arayüz, backend ve veritabanı tarafında birlikte çalışıyorum.'],
    },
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
  { name: 'Veri erişimi', color: 'var(--db)', items: 'EF Core, LINQ, SQL Server, T-SQL, Repository Pattern' },
  { name: 'Entegrasyon', color: 'var(--api)', items: 'REST, SOAP/WCF, SignalR, YARP, JWT, SSE' },
  { name: 'Frontend', color: 'var(--ui)', items: 'Angular, TypeScript, RxJS, PrimeNG' },
  { name: 'Araçlar', color: 'var(--mute)', items: 'Git, Azure DevOps Boards ve Repos, Postman, Claude Code, Codex, Antigravity' },
];

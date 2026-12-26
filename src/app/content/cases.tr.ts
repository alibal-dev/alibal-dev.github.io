export interface CaseBlock { title: string; text: string[] }
/** Hücre başındaki + olumlu, - olumsuz durumu gösterir. */
export interface CaseScenario { intro?: string; head: string[]; rows: string[][] }
export interface CaseStudy { id: string; title: string; summary: string; blocks: CaseBlock[]; scenario: CaseScenario; tech: string }

export const casesIntro =
  'Bir dış servis entegrasyonunda karşılaştığım hatayı, API Gateway’de istekleri nasıl yönettiğimi, liste sorgularını nasıl düzenlediğimi ve SignalR ile ekranlara nasıl bildirim ilettiğimi anlatıyorum. Örnek veriler ve senaryolar temsilidir.';

export const cases: CaseStudy[] = [
  {
    id: 'token',
    title: 'Süresi dolmamış bir token neden 401 döndürür?',
    summary: 'Bir dış servis entegrasyonunda, süresi dolmamış bir token’ın da reddedilebildiğini gördüm. Aynı hesaba bağlanan ikinci bir istemcinin ilk oturumu nasıl etkileyebileceğini anlatıyorum.',
    blocks: [
      {
        title: 'Sorunun Kaynağı',
        text: [
          'Uygulamalar aldıkları token’ı genellikle önbellekte tutar ve süresi dolana kadar kullanır. Servis ise bu süre dolmadan da 401 döndürebilir.',
          'Bazı servisler hesap başına tek bir aktif token tutar. Başka bir istemci aynı hesapla giriş yaptığında önceki token geçersiz kalır, önbellekteki süre bilgisi ise değişmez.',
        ],
      },
      {
        title: 'Ne değiştirdim?',
        text: ['Yetkilendirme hatası alan isteğin token’ını yenileyip isteği bir kez daha gönderen bir akış geliştirdim. İkinci deneme de başarısız olursa akış duruyor. Böylece uygulama önbelleği kullanmaya devam ederken geçersizleşmiş bir token için bir kez daha deneyebiliyor.'],
      },
      {
        title: 'Çözümün Sınırı',
        text: ['Bu yaklaşım, aynı hesabı paylaşan istemcilerde tek başına yeterli olmaz. Birinin aldığı yeni token diğerini geçersiz kılabilir. Özellikle eşzamanlı isteklerde yenileme işlemlerinin nasıl koordine edileceği ayrı bir tasarım kararı.'],
      },
    ],
    scenario: {
      head: ['Adım', 'A istemcisi', 'B istemcisi'],
      rows: [
        ['A giriş yapar', '+İlk token geçerli', 'Henüz giriş yapmadı'],
        ['B aynı hesapla giriş yapar', '-İlk token geçersiz', '+İkinci token geçerli'],
        ['A eski token ile istek gönderir', '-401 alır', '+İkinci token geçerli'],
        ['A yeni token alır', '+Üçüncü token geçerli', '-İkinci token geçersiz'],
      ],
    },
    tech: 'C#, HttpClientFactory, DelegatingHandler, JWT',
  },
  {
    id: 'quota',
    title: 'Sunucu meşgulse kullanıcının kotası azalsın mı?',
    summary: 'Bir API Gateway’de eşzamanlı istek sınırı ile kullanıcı kotası birbirini etkileyebilir. Kapasite dolduğu için reddedilen bir çağrının kullanıcının dakikalık hakkını neden tüketmemesi gerektiğini anlatıyorum.',
    blocks: [
      {
        title: 'Sorun',
        text: ['Yapay zekâ yanıtları uzun sürebilir ve parça parça gelir. Bu yüzden kullanıcının dakikalık hakkı olsa bile o anda yeni bir isteği işleyecek kapasite bulunmayabilir.'],
      },
      {
        title: 'Tasarım Kararı',
        text: ['Böyle bir durumda önce eşzamanlı istek sınırını kontrol etmeyi tercih ederim. Kapasite doluysa istek, kullanıcı kotasına ulaşmadan reddedilir. Kapasite varsa diğer sınırlar değerlendirilir. Yanıt da tamamının oluşması beklenmeden istemciye aktarılır.'],
      },
      {
        title: 'Teknik Çıkarım',
        text: ['Limitlerin sırası kullanıcının gördüğü sonucu değiştiriyor. Bu örnekte reddedilen çağrının kotaya etkisini anlamak için yalnızca HTTP durum koduna bakmak yetmiyor. İsteğin hangi kontrolde durduğunu da bilmek gerekiyor.'],
      },
    ],
    scenario: {
      intro: 'Bir kullanıcı dakikada beş istek gönderebiliyor. Servis aynı anda iki istek işleyebiliyor. Kullanıcı iki istek başlattı ve ikisi de hâlâ sürüyor. Kullanıcının üç hakkı kaldı.',
      head: ['Olay', 'Sonuç', 'Kalan hak'],
      rows: [
        ['İki istek sürerken üçüncüsü gelir', '-Kapasite dolu, 429', '3'],
        ['İlk istek tamamlanır', 'Bir yer açılır', '3'],
        ['Kullanıcı yeniden dener', '+İstek kabul edilir', '2'],
      ],
    },
    tech: 'C#, ASP.NET Core, YARP, SSE',
  },
  {
    id: 'lists',
    title: 'Dört eşleşme varken neden yalnızca biri görünüyor?',
    summary: 'Kurumsal listelerde farklı tablolardan gelen bilgiler aynı ekranda gösterilir. Geliştirdiğim servislerde filtreleri kullanıcının gördüğü alanlarla eşleştirdim ve sayfalamayı veritabanında uyguladım.',
    blocks: [
      {
        title: 'Sorun',
        text: ['Bir sipariş ekranını düşünelim. Kullanıcı tabloda müşteri adını görüyor. Sipariş kaydında ise müşterinin kimliği tutuluyor. Müşteri adına göre arama yapabilmek için filtrenin bu ilişkiyi hesaba katması gerekiyor.'],
      },
      {
        title: 'Nasıl çözdüm?',
        text: [
          'Önce kullanıcının erişebildiği kayıtları belirledim. Ardından sorguyu, ilişkili alanların da bulunduğu ekran modeline dönüştürdüm. Filtreyi ve sıralamayı bu model üzerinde uyguladım. Varsayılan sıralamayı yalnızca kullanıcı kendi sıralamasını seçmediğinde kullandım.',
          'Gruplama ve filtrelemeyi bellekte değil, veritabanında yaptım. Yalnızca gösterim amacıyla hesaplanan bazı alanları, ilgili sayfanın kayıtlarını aldıktan sonra doldurdum.',
        ],
      },
      {
        title: 'Teknik Sınır',
        text: ['Sayfa geldikten sonra hesaplanan bir alan üzerinden listenin tamamını doğru sıralamak mümkün olmuyor. Böyle bir istek geldiğinde hesabı sayfalamadan önce yapabilecek şekilde sorguyu yeniden ele almak gerekiyor.'],
      },
    ],
    scenario: {
      intro: 'Bir sipariş listesinde her sayfada altı kayıt gösteriliyor. Aranan müşteriye ait dört sipariş, filtresiz listenin dört farklı sayfasına dağılmış. Kullanıcı ilk sayfadayken arama yaptığında ne görmeli?',
      head: ['İşlem sırası', 'Gösterilen sonuç'],
      rows: [
        ['Önce ilk altı kaydı al, sonra ara', '-İlk sayfadaki tek eşleşme'],
        ['Önce tüm yetkili kayıtlarda ara, sonra sayfala', '+Dört eşleşmenin tamamı'],
      ],
    },
    tech: 'C#, EF Core, LINQ, SQL Server',
  },
  {
    id: 'live',
    title: 'Sipariş kargoya verildiğinde açık ekran nasıl güncellenir?',
    summary: 'Bir kullanıcı kaydı güncellediğinde aynı kaydı izleyen diğer kullanıcılar değişikliği sayfayı yenilemeden nasıl görebilir? Bu iletişim için geliştirdiğim SignalR Hub’larının rolünü temsili bir sipariş akışıyla anlatıyorum.',
    blocks: [
      {
        title: 'Sorun',
        text: ['Depo görevlisi bir siparişi “Kargoda” olarak işaretliyor. Destek ekibi aynı siparişi birkaç dakika önce açmış. Bir müşteri aradığında destek görevlisinin ekranında hâlâ “Hazırlanıyor” yazıyor. Üstelik sipariş, yalnızca hazırlanmakta olan kayıtları gösteren listede de duruyor.'],
      },
      {
        title: 'Benim Katkım',
        text: ['ASP.NET Core tarafında gerçek zamanlı iletişim için SignalR Hub’ları geliştirdim. Bu yapı sayesinde sunucu, bir değişiklik olduğunda bağlı istemcilere bildirim gönderebiliyor. Buradaki örnek, bu bildirimin bir Angular ekranında nasıl kullanılabileceğini gösteriyor.'],
      },
      {
        title: 'Neden yalnızca durum etiketini değiştirmek yetmiyor?',
        text: ['Siparişin durumu değişince filtreye uyan kayıt sayısı da değişiyor. Satırı ekrandan silmek, sayfanın sonunda boşluk bırakabilir. Bu örnekte açık siparişin ayrıntısını hemen güncelleyip listeyi aynı filtre ve sıralamayla yeniden sorgulamayı tercih ederim. Bunun maliyeti ek bir API çağrısı. Karşılığında ekrandaki satırlar ve toplam kayıt sayısı aynı sorgunun sonucunu yansıtır.'],
      },
      {
        title: 'Bağlantı kesilirse ne olur?',
        text: ['Destek ekranı çevrimdışıyken bir güncellemeyi kaçırabilir. Bu senaryoda bağlantı yeniden kurulduğunda açık siparişi ve filtrelenmiş listeyi API’den tekrar alırım. Böylece ekran, son bildirimi almamış olsa bile güncel duruma döner.'],
      },
    ],
    scenario: {
      head: ['Adım', 'Depo ekranı', 'Destek ekranı'],
      rows: [
        ['İki kullanıcı aynı siparişi açar', 'Hazırlanıyor', 'Hazırlanıyor'],
        ['Görevli siparişi kargoya verir', 'API yeni durumu kaydeder', '-Önceki durum görünür'],
        ['Sunucu SignalR üzerinden değişikliği bildirir', 'Kargoda', '+Açık siparişin durumu “Kargoda” olur'],
        ['Ekran etkin filtreyle listeyi yeniden sorgular', 'Kargoda', '+Sipariş “Hazırlanıyor” listesinden çıkar'],
      ],
    },
    tech: 'C#, ASP.NET Core SignalR, Angular, TypeScript',
  },
];

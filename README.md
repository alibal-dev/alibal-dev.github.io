# Ali Bal | Portfolyo

Kişisel sitem: **https://alibal-dev.github.io** ([English](https://alibal-dev.github.io/en/))

![Ali Bal, Full-Stack Developer](public/ali-bal.png)

Angular ile yazdım, sayfalar derleme sırasında statik HTML olarak üretiliyor.

## Sitede neler var?

- **Çözdüğüm problemler:** Token yenileme, istek limitleri, sunucu tarafında listeleme ve SignalR üzerine dört vaka
- **API gateway simülasyonu:** Doğrulama, istek sınırı, yük dengeleme ve sağlık kontrolü açılıp kapatılabiliyor
- **Yönetim platformu:** İş kurallarını çalıştıran beş küçük modül ve kodları
- **Listenin arkasındaki kod:** Aynı isteğin Angular, .NET, EF Core ve SQL katmanları

## Teknik notlar

- Angular 22, standalone bileşenler, signals, zoneless
- Canvas ile çizilen izometrik sahneler, ek animasyon kütüphanesi yok
- Türkçe ve İngilizce, eksik çeviri derlemeyi durdurur
- Bütün animasyonlar sistemin "hareketi azalt" tercihine uyar
- Vitest ile testler, GitHub Actions ile yayın

## Çalıştırma

```bash
npm install
npm start          # http://localhost:4200
npm test
npm run build
```

| Yol | İçerik |
| --- | --- |
| `src/app/content/` | Türkçe ve İngilizce metinler, vakalar, kod örnekleri |
| `src/app/sections/` | Sayfa bölümleri ve canvas çizimleri |
| `src/app/core/` | Dil, sayfa bilgileri, kod yazma efekti, tarayıcı yardımcıları |

`main` dalına gönderilen her değişiklik test edilip GitHub Pages'e çıkar.

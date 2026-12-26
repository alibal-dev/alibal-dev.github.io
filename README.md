# Ali Bal portfolyo

Angular 22 ile yazılmış, statik üretilen kişisel site.

```bash
npm install
npm start          # http://localhost:4200
npm test
npm run build      # çıktı: dist/alibal-portfolio/browser
```

## Nerede ne var?

| Yol | İçerik |
| --- | --- |
| `src/app/content/portfolio.tr.ts` | Bağlantılar, deneyim, yetkinlikler, kod örnekleri |
| `src/app/sections/` | Sayfa bölümleri |
| `src/app/sections/stack-scene.renderer.ts` | Açılıştaki izometrik canvas sahnesi |
| `src/app/sections/gateway.sim.ts` | Gateway simülasyonunun karar modeli |
| `src/app/sections/design-lab.css` | Aynı HTML için dört görsel dil |
| `src/app/core/` | Kod yazma efekti, görünme animasyonu, tarayıcı yardımcıları |
| `src/styles.css` | Renkler ve ortak stiller |

Bütün animasyonlar sistemin "hareketi azalt" tercihine uyar.

## Yayın

`main` dalına gönderilen her değişiklik `.github/workflows/pages.yml` ile test edilip GitHub Pages'e çıkar.
Repo ayarlarında **Pages → Source → GitHub Actions** seçili olmalı. Repo adı `<kullanıcı>.github.io` değilse
derlemeye `--base-href /<repo>/` ekle.

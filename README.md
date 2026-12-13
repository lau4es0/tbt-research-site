# TBT Research Group — site

Bu depo, sitenin **derlenmiş hâlini** tutar. Derleme adımı yoktur; Cloudflare
`public/` klasöründeki dosyaları olduğu gibi yayınlar.

## Cloudflare ayarları

Panelde iki ayrı akış var. Hangisine düştüysen onu kullan.

### Workers (panelin "Connect to Git" akışı)

Depodaki `wrangler.jsonc` bu akış için duruyor, başka ayar gerekmez.

| Alan | Değer |
|---|---|
| Build command | (boş bırak) |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler versions upload` |
| Path | `/` |
| Variable name / value | (boş bırak) |

`npx wrangler preview` diye bir komut yok; önizleme komutu bu hâliyle kalırsa
önizleme derlemeleri hata verir. Ya yukarıdaki komutu yaz ya da
"Enable Preview builds" anahtarını kapat.

### Pages

| Alan | Değer |
|---|---|
| Framework preset | None |
| Build command | (boş bırak) |
| Build output directory | `public` |
| Production branch | `main` |

## Ne nerede

- `wrangler.jsonc` — Cloudflare'e yayınlanacak klasörü ve 404 davranışını söyler
- `public/index.html` — tek sayfalık site
- `public/methods/` — metot sayfası
- `public/_assets/` — Astro'nun ürettiği, adı içeriğine göre değişen paketler
- `public/models/` — 3B model (`hero.glb`) ve sahnelerin poster görüntüleri
- `public/img/` — çizimler ve fotoğraflar
- `public/_headers`, `public/_redirects` — önbellek süreleri, güvenlik
  başlıkları ve eski Wix adreslerinden yeni bölümlere yönlendirmeler.
  Her iki akış da bu dosyaları okur; silinmemeleri gerekir.
- `public/sitemap.xml`, `public/robots.txt` — arama motorları için

`sitemap.xml` ve `robots.txt` içindeki alan adı, site kendi adresine taşınınca
güncellenmeli.

## Siteyi güncelleme

Kaynak proje ayrı duruyor (Astro + React + React Three Fiber). Orada
`npm run build` çalıştırıldığında oluşan `dist/` klasörünün içeriği, bu deponun
`public/` klasörüne kopyalanıp işlenir (commit). Cloudflare, `main` dalına
gelen her itmeden sonra yeni sürümü kendiliğinden yayınlar.

Tasarım çizgisi (renk, tipografi, ışık, malzeme ve yapılmayacaklar listesi)
kaynak projedeki `DESIGN.md` dosyasındadır.

# TBT Research Group — site

Bu depo, sitenin **derlenmiş hâlini** tutar. Cloudflare Pages bu depodaki
dosyaları olduğu gibi yayınlar; derleme adımı yoktur.

## Cloudflare Pages ayarları

| Alan | Değer |
|---|---|
| Framework preset | None |
| Build command | (boş bırak) |
| Build output directory | `/` |
| Production branch | `main` |

`_headers` ve `_redirects` dosyaları Pages'in kendi yapılandırma dosyalarıdır:
önbellek süreleri, güvenlik başlıkları ve eski Wix adreslerinden yeni bölümlere
yönlendirmeler oradadır. Silinmemeleri gerekir.

## Ne nerede

- `index.html` — tek sayfalık site
- `methods/` — metot sayfası
- `_assets/` — Astro'nun ürettiği, adı içeriğine göre değişen paketler
- `models/` — 3B model (`hero.glb`) ve sahnelerin poster görüntüleri
- `img/` — çizimler ve fotoğraflar
- `sitemap.xml`, `robots.txt` — arama motorları için

`sitemap.xml` ve `robots.txt` içindeki alan adı, site kendi adresine taşınınca
güncellenmeli.

## Siteyi güncelleme

Kaynak proje ayrı duruyor (Astro + React + React Three Fiber). Orada
`npm run build` çalıştırıldığında oluşan `dist/` klasörünün içeriği, bu deponun
köküne kopyalanıp işlenir (commit). Pages, `main` dalına gelen her itmeden
sonra yeni sürümü kendiliğinden yayınlar.

Tasarım çizgisi (renk, tipografi, ışık, malzeme ve yapılmayacaklar listesi)
kaynak projedeki `DESIGN.md` dosyasındadır.

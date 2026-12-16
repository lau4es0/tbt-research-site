# TBT · Suluboya tasarım çalışması

**[Kaynak ZIP’ini indir](https://github.com/lau4es0/tbt-research-site/archive/refs/heads/kurtarma-ekip.zip)** · **[Güncel devir notu](handoff.md)** · [Prototip ve kaynaklar](prototype/README.md)

Bu dalda ekip bölümü ve hücre göçü karşılaştırması yer alır. Doku bölümünde genel prostat suluboyası ve kaynak H&E kesiti vardır. Görsel seçiminde kullanıcının `TBT.html` sürümü esas alınacak. [Üç yeni çizim](docs/sanat/README.md) yalnızca arşivde tutuluyor.

Ana sayfa tasarımına `prototype/` dizininde devam edin. Aşağıdaki eski yayınlama notları V6 sitesine aittir. Bu dalın ana sayfa prototipi ayrı tutuluyor.

---

# TBT Research Group — site

Bu depo iki şey tutar: sitenin **kaynağını** `site/` klasöründe ve
**derlenmiş hâlini** `public/` klasöründe. Cloudflare'in kendi derleme adımı
yoktur; `public/` içindeki dosyaları olduğu gibi yayınlar.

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

- `site/` — sitenin kaynağı (Astro + React + React Three Fiber). `site/public/`
  Astro'nun kopyaladığı duruş dosyalarıdır, depo kökündeki `public/` ise
  yayınlanan çıktıdır. İkisi aynı şey değil.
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

Değişiklik `site/` içinde yapılır, sonra çıktı `public/` klasörüne taşınır:

```
cd site
npm install          # ilk seferde
npm run build        # site/dist/ oluşur, 0 hata vermeli
cd ..
rm -rf public && mkdir public && cp -r site/dist/. public/
git add -A && git commit -m "..." && git push
```

Cloudflare, `main` dalına gelen her itmeden sonra yeni sürümü kendiliğinden
yayınlar; iki üç dakika sürer.

Çıktıyı `public/` içine elle düzenlemeyin. `site/` içinde derlenen hangi sürüm
olursa olsun, bir sonraki kopyalama o düzenlemeyi siler. Sitede eski bir şey
görünüyorsa sebebi genellikle budur.

Tasarım çizgisi (renk, tipografi, ışık, malzeme ve yapılmayacaklar listesi)
`site/DESIGN.md` dosyasındadır.

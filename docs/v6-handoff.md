# Devir notu — TBT Research Group sitesi

Tarih: 14 Aralık 2026. Bu not, işi Codex'e devretmek için yazıldı.
Önce bunu, sonra `GEMINI.md`, `PRODUCT.md` ve `site/DESIGN.md` dosyalarını okuyun.

## Şu anki durum

- `main` = `c5d6ca8` ("Merge pull request #2"). Tüm iş bu dalda.
- PR #2 birleştirildi. İçinde şunlar var:
  - **v6 tasarım commit'leri** (`c25a295` … `2c45647`): İsviçre editoryal görünüm, 3WN7 kaydırmalı anlatım, telefon düzeni, dergi çeyreklerinin gizlenmesi.
  - **`edbb298`**: depo kökünde yeni `PRODUCT.md`. Kitleler, amaç, konumlanma ve bütünlük kuralları burada.
  - **`6d5d197`**: ana sayfa eleştirisinden çıkan 30 bulgunun düzeltmesi. Ayrıntısı aşağıda.
- `public/`, `site/dist` çıktısının güncel kopyası. Derleme 0 hata ile geçiyor.

## Çözülmemiş sorun: canlı site güncellenmedi

- tbtresearch.org hâlâ eski sürümü (`bad9fe0`) sunuyor.
  - Kontrol: `/_assets/index.CCMnFtz-.css` → 404, `/_assets/index.ZDk0NK9F.css` → 200.
- Cloudflare Workers Builds ayarları doğru:
  - depo bağlı;
  - dal `main`;
  - build command boş;
  - deploy `npx wrangler deploy`;
  - kök `/`.
- Ama panel **"Your last build was canceled"** diyor.
- Sonraki adım:
  1. Paneldeki "View build" sayfasından **Retry build** yapın.
  2. Yine iptal olursa derleme günlüğüne bakın.
- **Şüphe:** depo Git'in **SHA-256** nesne biçimini kullanıyor (`git rev-parse --show-object-format` → `sha256`).
  - Codex'in GitHub incelemesi tam bu yüzden çöktü: `Provided git ref … does not exist`.
  - Cloudflare'in klonlama adımı da aynı yerde takılıyor olabilir.
- Çözüm seçenekleri:
  - (a) `public/` klasörünü yerelden `npx wrangler deploy` ile yüklemek. Cloudflare hesabı gerekir.
  - (b) Depoyu SHA-1 biçiminde yeni bir depoya taşımak. Bu, geçmişi yeniden yazmak demek; sahibine sormadan yapmayın.

## Değişmez kurallar (GEMINI.md ve PRODUCT.md'den)

- Hibe bütçeleri, taslak ya da kabul edilmemiş projeler, iç envanterler ve yayımlanmamış iç bileşik kodları **asla** sitede gösterilmez.
- Dergi çeyrekleri (Q1–Q4) JCR'ye karşı doğrulanmadı.
  - `SHOW_QUARTILES = false` kalır.
  - Çeyrek gösterilmez, uydurulmaz.
- Sayılar yalnızca yayımlanmış değerlerden gelir (`site/src/data/findings.ts`).
  - Şemalar yalnızca mekanizmayı gösterir.
  - Kaydırıcılar son adımda yayımlanmış değere oturur.
- EN/TR eşitliği korunur:
  - Her yeni İngilizce metnin Türkçesi `site/src/i18n/dict.ts` içine eklenir.
  - Değişken metinler için `site/src/components/Lang.astro` içindeki RULES regex'leri kullanılır.
- WebGL, R3F ve Mol* adaları `client:only="react"` ile yüklenir.
- Düzenleme yalnızca `site/` içinde yapılır. Sonra çıktı köke kopyalanır:

```
cd site && npm install && npm run build
cd .. && rm -rf public && mkdir public && cp -r site/dist/. public/
```

  `public/` içinde elle değişiklik yapmayın. Not: `_headers` ve `_redirects` `site/public/` içinden geliyor.

## Son turda değişenler (6d5d197)

- **Bulgular** (`FindingsInteractive.tsx`, `FindingPlayer.astro`, `Findings.astro`):
  - Kaydırıcı adım adım ilerliyor ve sekmelerle `FINDING_FRAME_EVENT` üzerinden eşleniyor.
  - Son adımda yayımlanmış değeri gösteriyor.
  - Altta "Schematic. Published value: …" notu var.
  - COX-2 için `COX_LOG = Math.log10(2611)` kullanılıyor.
- **Yeni `Join.astro` (`#join`)**:
  - Öğrenciler, iş birliği yapmak isteyenler ve basın için üç yol.
  - Her yol, `site.ts` içindeki `mailto(subject)` yardımcısıyla konu satırı dolu bir e-posta açıyor.
- **Navigasyon**: Platform, Findings, Publications, Team, Methods, Contact.
- **Hero**: "Work with us" (`#join`) ve "Read the publications" butonları.
- **About**: KPI kutuları kaldırıldı, yerine `dl.about-facts` geldi.
- **Platform**:
  - Bölümlerin herkesin anlayacağı başlıkları ve teknik alt başlıkları (`tech`) var.
  - Görünüm modu ve Z düzlemi kontrolleri kaldırıldı.
- **Publications**:
  - Arama kutusu eklendi.
  - "Copy all / shown as BibTeX" butonu eklendi.
  - Boş durumda bir sıfırlama düğmesi var.
  - Dergiler bir `<details>` içine alındı.
- **News**: ilk 4 haber gösteriliyor, gerisi "Earlier news" içinde.
- **Genel**:
  - Bölüm üstündeki küçük etiketler (kicker) kaldırıldı.
  - Mono yazı yalnızca DOI, PDB kodu ve sayısal değerlerde kaldı.
  - "Inspect in Mol*" yazan yerler artık "View in 3D".
  - Koyu bantlarda odak halkası düzeltildi.
  - Lenis ve sayı sayan animasyon kaldırıldı.
- **Doğrulama**:
  - `npm run build` 0 hata verdi.
  - Playwright ile 1440 ve 390 genişlikte konsol hatası ve yatay taşma yok.
  - TR geçişi çalışıyor.
  - Impeccable tarayıcı denetimi `[]` döndü.

## Grubun onaylaması gerekenler

- Join bölümündeki metin. Açık pozisyon vaadi içermiyor.
- "9 funded programmes" sayısı.
- Platform bölümlerinin yeni başlıkları.
- `/methods/` sayfasındaki kontroller de mono'dan çıktı. Bu sayfa ayrıca gözden geçirilmeli.
- PRODUCT.md'deki erişilebilirlik hedefi (WCAG 2.1 AA) varsayım olarak yazıldı, onaylanmadı.

## Notlar

- `site/.impeccable/` git'e girmiyor (`.gitignore`). Eleştiri anlık görüntüsü orada: 25/40 puan, 30 bulgu.
- Kaynak taramasında kalan tek uyarı bilinçli: `--ease-back` geri sekme eğrisi.

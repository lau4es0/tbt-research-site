# TBT Research Group — tasarım çizgisi (Living Science, v6)

Bu dosya siteye görsel katkı yapacak herkes (insan veya model) için yazıldı.
Sayılar `src/styles/global.css` içindeki gerçek token'lardır; tahmin değildir.
Eski "arşiv kâğıdı / matbaa" çizgisi Aralık 2026'da bırakıldı: müze gibi ve
kasıntı duruyordu.

**Tek cümlede:** Koyu bir mikroskopi sahnesi ile ferah, aydınlık bir galeri
bandının art arda geldiği çağdaş bir bilim sayfası. Görseller gerçek yapılardan
ve yayımlanmış değerlerden gelir, süs için değildir.

Yapay zekâ araçlarının kural dosyası kökteki `GEMINI.md`'dir; bu dosyayla
çelişirse ikisi birlikte güncellenir.

---

## 1. İki yüzey

Her bölüm ya `.band-dark` ya da `.band-light` sınıfını taşır. Token'lar bu
sınıfın içinde yeniden tanımlanır; bileşenler her zaman `--paper`, `--ink`,
`--copper` gibi aynı adları kullanır, bandın hangisi olduğunu bilmez.

| Rol | Koyu bant | Açık bant |
|---|---|---|
| Zemin (`--paper`) | `#0B0E14` | `#F8F9FA` |
| Yüzey (`--vellum`) | `#121722` | `#FFFFFF` |
| İkinci yüzey (`--stone`) | `#182030` | `#EEF1F5` |
| Metin (`--ink`) | `#F3F5F8` | `#111418` |
| Soluk metin (`--ink-muted`) | `#98A3B8` | `#525B6B` |
| Çizgi (`--rule`) | `rgba(243,245,248,.12)` | `rgba(17,20,24,.09)` |

Koyu: Hero, Platform, Model sistemleri, `/methods/` cihaz çerçeveleri, Footer.
Açık: About, Findings, Funding, Leader, People, Publications, News, Memories.

## 2. Aksan renkleri

Her aksanın açık ve koyu bant için ayrı tonu var; koyu banttaki ton daha açıktır
ki kontrast tutsun.

| Token | Açık | Koyu | Anlamı |
|---|---|---|---|
| `--verdigris` | `#0F766E` | `#2DD4BF` | Antioksidan / NRF2 ekseni, doğal ürünler, endotel |
| `--copper` | `#C2410C` | `#FB923C` | Öncü molekül, kovalent bozma, NRF2 peptidi, ana vurgu |
| `--cobalt` | `#1D4ED8` | `#60A5FA` | In silico, docking, ADMET, atomik yapı |
| `--ochre` | `#B45309` | `#FBBF24` | Ferroptoz, lipit peroksidasyonu, H₂S, hipoksik çekirdek |
| `--wine` | `#9D174D` | `#F472B6` | İmmüno-onkoloji, 3D TNBC, mikroglia NLRP3, glioma |

Kurallar:
- Bir ekranda ya da bir şemada en fazla iki aksan.
- Renk bilgi taşır (hangi eksen, hangi hücre katmanı, hangi durum); süs değildir.
  Şema gri tonlamada da okunabilmeli: etiket, şekil ya da çizgi stili ile.
- Gökkuşağı / jet renk haritası yok.

## 3. Tipografi

- Başlık ve gövde: **Albert Sans Variable**. Başlıklar 600 ağırlık, sıkı
  harf aralığı (`-0.03em` civarı). Gövde 17px (`--t-base`).
- **IBM Plex Mono** yalnızca PDB kodları, ölçek işaretleri ve sayısal okumalar
  için. Her etiketi mono yapmak sayfayı katalog gibi gösterir.
- Ölçek: `--t-xs .75rem`, `--t-sm .875rem`, `--t-base 1.0625rem`,
  `--t-lg 1.25rem`, `--t-xl`, `--t-2xl`, `--t-display` (hepsi `global.css`'te).
- Satır uzunluğu 80 karakterin altında.

## 4. Biçim

- Köşe yarıçapları: `--radius-xs 6px`, `--radius-sm 10px`, `--radius-md 16px`,
  `--radius-lg 22px`, `--radius-pill` (filtreler ve küçük düğmeler için).
- Sayfa genişliği `1440px`, kenar `clamp(20px, 4vw, 56px)`, sütun arası
  `clamp(16px, 1.8vw, 28px)`.
- Üst menü yarı saydam: koyuda `rgba(11,14,20,.72)`, açıkta
  `rgba(248,249,250,.84)`, arkasında bulanıklık.
- Gölge tek bir token'dan gelir (`--elevated-shadow`); kart kart farklı gölge
  uydurulmaz.

## 5. Hareket

- Easing: `--ease-out-quart` (varsayılan), `--ease-back` (yerine oturan
  açılışlar), `--ease-in-out-quint` (iki durum arası).
- Arayüz geçişi 160–300 ms, bölüm açılışı 400–900 ms.
- Ekran dışındaki her WebGL ve Canvas sahnesi durur (`useSceneVisibility`,
  `IntersectionObserver`).
- `prefers-reduced-motion: reduce` altında her şey son hâlinde durur; sahneler
  sabit bir kareye düşer.

## 6. 3B ve şemalar

- Hero modeli gerçek yapıdır: `public/models/hero.glb` (PDB 3WN7). Bir
  sahnenin gösterdiği yapı, anlattığı hedefle aynı olmalı; 3WN7 ilgisiz
  bölümlerde tekrar kullanılmaz. Atomik ölçekte diğer hedefler (1PIN, 7ALV,
  4UND) Mol* ile açılır.
- Hücre, sferoid ve ksenograft ölçeği için `SpheroidScene3D` ve
  `ModelSystems3D` gölgelendiricileri kullanılır.
- WebGL / R3F / Mol* adaları `client:only="react"` ile yüklenir; sunucu
  tarafında Three.js çalışmaz.
- Şemalardaki sayılar yalnızca yayımlanmış değerlerden (`src/data/findings.ts`)
  gelir. Gösterim amaçlı simülasyonlar bunu ekranda açıkça söyler.

### Aralık 2026 eleştirisinden kalan kurallar

- Bölüm başlıklarının üstüne küçük etiket (kicker / eyebrow) konmaz.
- Yuvarlak köşeli kartın bir kenarına renkli şerit çekilmez. Eksenin rengi küçük bir nokta olarak görünür; etiket metni mürekkep rengindedir.
- KPI kutusu, başında sıfır olan sayı ("04") ve sayaç animasyonu kullanılmaz.
- Bulgular levhalarındaki kaydırıcı yalnızca okuma adımlarında durur; levhada yalnızca yayımlanmış değer yazar ve şema "Şema" diye etiketlenir.
- İletişim menüde, mobil menüde ve komut paletinde ("Yürütücüye e-posta gönderin") bulunur. `#join` bölümü öğrenci, iş birlikçi ve basın için konu satırı dolu birer `mailto` verir.

## 7. Dar ekran

Telefonda (≤959px) uyulacaklar. Bunlar v6'da bulunup düzeltilen hatalardan
çıkarıldı:
- Izgara kullanan her kart `grid-template-columns: minmax(0, 1fr)` taşır.
  Yoksa sütun içeriğe göre genişler ve sayfa yana kayar.
- Hero'daki 3B iğne etiketleri piksel konumludur; dar ekranda gizlenir, yerine
  modelin altındaki statik anahtar (`.protein-key`) görünür.
- Üst menüde ≤540px'te yalnızca "TBT" ve arama ikonu kalır. Klavye kısayolu
  (`Ctrl K`) dokunmatik ekranda gösterilmez.
- 360px ve 390px genişlikte `document.documentElement.scrollWidth` ekran
  genişliğine eşit olmalı.

## 8. İçerik ve gizlilik

- Metin grubun eski sitesinden ve grubun kendi beyanlarından gelir; hiçbir şey
  uydurulmaz.
- Bütçeler, taslak/kabul edilmemiş projeler, iç envanterler ve yayımlanmamış
  bileşik kodları sitede yer almaz.
- Dergi çeyrekleri (Q1–Q4) Clarivate JCR ile doğrulanmadı ve gizli
  (`SHOW_QUARTILES = false`). Değerleri grup doğrulamadan açılmaz.
- EN/TR çevirisi (`src/i18n/dict.ts`), `MolstarDrawer`, `llms.txt`,
  `img/og-card.jpg` ve `sitemap.xml` korunur.

## 9. Kabul kontrolü

Bir değişikliği kabul etmeden önce:
1. `npm run build` 0 hata veriyor mu?
2. 1440, 820, 390 ve 360px genişlikte yana taşma var mı?
3. Bir ekranda ikiden fazla aksan var mı?
4. Yeni bir renk, yazı tipi ya da köşe yarıçapı token'ların dışından mı geldi?
5. `prefers-reduced-motion` açıkken sayfa durağan ve eksiksiz mi?
6. Şemadaki her sayının yayımlanmış bir kaynağı var mı?

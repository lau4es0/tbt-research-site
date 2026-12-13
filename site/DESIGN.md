# TBT Research Group — tasarım çizgisi

Bu dosya, siteye 3B cilası ya da başka bir görsel katkı yapacak herkes (insan
veya model) için yazıldı. Amacı tek şey: sayfanın çizgisini korumak. Aşağıdaki
sayılar sitede şu an kullanılan gerçek değerler; tahmin değil.

**Tek cümlede:** Bu sayfa matbaa kâğıdına basılmış bir bilim dergisi gibi
durur; içine stüdyoda çekilmiş, lake cilalı, mat kâğıt zemin üzerinde duran
gerçek moleküler nesneler yerleştirilmiştir. Ekran parlaklığı değil, boya ve
ışık vardır.

---

## 1. Asla yapılmayacaklar

Bu liste pazarlık konusu değil. Aşağıdakilerden biri sayfaya girdiyse cila
başarısız olmuş demektir.

**3B tarafında:**
- Siyah ya da koyu lacivert sahne zemini. Zemin daima kâğıt rengi (`#F5F3EE`).
- Neon, parlayan kenarlar, güçlü `emissive`, lens flare, "god ray", ışık hüzmesi.
- Bloom'un görünür olması. Bloom neredeyse kapalıdır (aşağıya bak).
- Krom, ayna, metalik görünüm. `metalness` 0'dır (tek istisna aşağıda).
- Cam/buzlu cam (glassmorphism), `transmission`, kalın `bevel`.
- Ortamda uçuşan parçacıklar, yıldız tozu, bokeh, duman, hacimsel sis.
- Mor–mavi degrade, siber/holografik palet, "neon biotech" estetiği.
- Hızlı otomatik dönüş, sonsuz spin, serbest `OrbitControls`, zıplayan nesne.
- Klişe görseller: sarmal DNA animasyonu, parlayan beyin, devre kartı doku.
- Taban ızgarası (grid floor), yansıtan zemin, sonsuz düzlem.

**Arayüz tarafında:**
- Degrade yazı, degrade dolgu, yazıya gölge.
- Her şeye `border-radius`, her kartın altına aynı `rgba(0,0,0,.1)` gölge.
- İçeriği aynı yuvarlak kartlara bölmek (SaaS kart kiti).
- Tracking'i açılmış BÜYÜK HARF etiketler her başlığın üstüne.
- Sırası olmayan içeriğe `01 / 02 / 03` numaraları.
- Buton ve bağlantı metnine eklenen `→`.
- Orta nokta ile birleştirilmiş meta dizileri (`A · B · C`).
- Başlıkta tek kelimeyi renklendirmek ya da italiğe almak.
- Emoji, ikon seti, stok ikonografi.

---

## 2. Renk

Palet ekran renkleri değil, arşiv kâğıdı üzerinde kurumuş mineral pigmentlerdir. Hepsi `src/styles/global.css` içinde token olarak tanımlıdır; rastgele renk uydurulmaz.

| Rol | Değer | Yıkama (Wash) |
|---|---|---|
| Kâğıt (ana zemin) | `#F5F3EE` | — |
| Vellum (açık yüzey) | `#FAF9F6` | — |
| Stone (ikinci yüzey) | `#ECE9E1` | — |
| Mürekkep (metin) | `#111110` | — |
| Soluk mürekkep | `#575550` | — |
| Bakır (`copper` — öncü molekül / temel aksan) | `#9A4A2E` | `#F3E4DC` |
| Verdigris (`verdigris` — antioksidan / vasküler / canlılık) | `#1D6B66` | `#E2EEEC` |
| Kobalt (`cobalt` — in silico / ADMET / yapı / nükleik aks) | `#2A4B7C` | `#E4EBF3` |
| Aşı boyası (`ochre` — metabolik stres / ferroptoz / hipoksi) | `#8F5E10` | `#F4EAD6` |
| Mürdüm (`wine` — immüno-onkoloji / NLRP3 / hücre döngüsü) | `#6E264D` | `#F0E3EA` |
| Çizgi | `rgba(17,17,16,0.13)` | — |
| Güçlü çizgi | `rgba(17,17,16,0.32)` | — |

Kurallar:
- Beş mineral pigmentin tamamı `--paper`, `--vellum`, `--stone` ve kendi `-wash` yüzeyleri üzerinde WCAG 2.1 AA (`>= 4.5:1`) ve renk körlüğü ayrımı (`min ΔE >= 10.2`) ile doğrulanmıştır.
- Bir ekranda veya diyagramda en fazla **iki anlamsal aksan** kullanılır.
- Renk yalnızca bilimsel anlam taşır (molekül sınıfı, yolak ekseni, doku katmanı, deneysel durum); süs veya gökkuşağı dekoru olarak kullanılmaz.
- Saf siyah (`#000`) ve saf beyaz (`#FFF`) metin veya zemin olarak kullanılmaz.

---

## 3. Tipografi

- Başlıklar: **Newsreader Variable** (serif), `font-weight: 400`,
  `letter-spacing: -0.012em`, `text-wrap: balance`. Başlıklar kalın değildir.
- Gövde ve arayüz: **Albert Sans Variable**, 17px (`1.0625rem`), satır
  yüksekliği 1.6.
- Veri, etiket, ölçü, kod: **IBM Plex Mono** 400/500. Bu yazı tipinin ilerlemesi
  tam `0.6em`'dir; SVG etiket genişlikleri bu yüzden hesaplanabilir.
- Ölçek 17px gövdeden 1.25 oranıyla çıkar:
  `--t-xs .75rem`, `--t-sm .875rem`, `--t-base 1.0625rem`, `--t-lg 1.3125rem`,
  `--t-xl clamp(1.5rem, 1.2rem + 1vw, 2rem)`,
  `--t-2xl clamp(2rem, 1.4rem + 2.2vw, 3.25rem)`,
  `--t-display clamp(2.75rem, 1.6rem + 4.2vw, 5.75rem)`.
- Satır uzunluğu 80 karakterin altında tutulur.

---

## 4. Düzen

- Sayfa genişliği `1440px`, kenar boşluğu `clamp(20px, 4vw, 56px)`,
  sütun arası `clamp(16px, 1.8vw, 28px)`, bölüm arası `clamp(88px, 12vh, 168px)`.
- Köşe yarıçapı 1px ve 2px'tir (`--radius-xs`, `--radius-sm`). Yuvarlak kart yok.
- Ayırıcı olarak kutu ve gölge değil, saç teli kalınlığında çizgi kullanılır.
- Bir şema ailesi (örneğin bulgu şemaları) tek bir `viewBox` ve eşit genişlikte
  kolonlar kullanır. Farklı genişlikteki kartlara aynı `viewBox`'ı koymak
  punto ve çizgi kalınlığını kart kart değiştirir; sayfanın amatör görünmesinin
  en hızlı yolu budur.
- Şemaların içinde yazı yoktur. Etiketler SVG'nin dışında, HTML olarak, sayfanın
  kendi yazı tipiyle dizilir. Böyle bir etiket hem çevrilebilir hem de hizalıdır.

---

## 5. Hareket

Hareket, bir şeyin değiştiğini göstermek içindir; dekor değildir.

- Yumuşak kaydırma: Lenis, `lerp: 0.11`, `smoothWheel: true`.
- Easing'ler: `--ease-out-quart: cubic-bezier(.25,1,.5,1)` (varsayılan),
  `--ease-back: cubic-bezier(.34,1.32,.52,1)` (yerine oturan açılışlar),
  `--ease-in-out-quint: cubic-bezier(.83,0,.17,1)` (iki durum arası geçiş).
- Süreler: arayüz geçişi 160–300 ms, bölüm açılışı 400–900 ms, çizgi çizilmesi
  1.1–1.4 s. Bundan uzun hiçbir şey kendiliğinden oynamaz.
- Kendiliğinden oynayan hareket sayfada tek bir yerde toplanır. Her bölüme
  "aşağıdan yukarı belirme" eklenmez; her kartın üstüne hover büyümesi konmaz.
- `prefers-reduced-motion: reduce` altında her şey son hâlinde durur: döngüler
  durur, belirmeler anında olur, 3B sahne `frameloop="demand"`e düşer.

---

## 6. 3B sahne

Sahnenin kuralı şu: bu bir ürün fotoğrafıdır. Stüdyo, kâğıt zemin, lake cila.

**Kamera ve render**
- `fov: 30` (uzun lens; geniş açı perspektifi bozar), `near .1`, `far 50`,
  pozisyon `[0,0,6]`.
- `dpr={[1, 1.75]}`, `antialias: false` (SMAA post'ta), `ACESFilmicToneMapping`,
  `toneMappingExposure: 1.0`.
- Canvas zemini kâğıt rengi. Nesnenin arkasında, yalnızca hero'da, bir kez
  çizilen `CanvasTexture`: teal, ochre, clay, plum ve sage radyal yıkamaları,
  opaklık 0.08–0.26. Bu doku hareket etmez, parlamaz.
- Model çerçevenin sağ %46'sına `camera.setViewOffset` ile kaydırılır; nesne
  ortalanmaz, metin solda kalır.

**Işık** (drei `Environment` + `Lightformer`, `frames={1}`)
- Anahtar: büyük `rect`, `intensity 3.2`, beyaz, sol üst `[-4,4.5,3]`.
- Kontur: ince dikey `rect`, `intensity 2.4`, `#FFF6EC`, sağ arka `[4.5,1,-3.5]`.
- Alçak dolgu: geniş `rect`, `intensity 0.9`, ön alt `[0,-2.5,5]`.
- Üst halka: `ring`, `intensity 1.6`, `[0,6,0]`.
- **Negatif dolgu:** iki koyu panel (`#181818`, `intensity 1`) sağda ve solda.
  Lake yüzeyin keskin kenar yansımasını bunlar verir. Bunlar çıkarılırsa nesne
  plastikleşir.
- Nokta ışık, spot, renkli ışık yoktur.

**Malzeme** (hepsi `MeshPhysicalMaterial`)
- Protein gövdesi: `roughness .2`, `metalness 0`, `clearcoat 1`,
  `clearcoatRoughness .05`, `envMapIntensity 1.45`, `vertexColors: true`.
- Bağlanan peptit: `color #A64B2C`, `roughness .22`, `metalness .3`,
  `clearcoat .9`, `emissive #7A2A10`, `emissiveIntensity .28–.44` arasında çok
  yavaş nefes alır. Sahnedeki tek `emissive` budur ve amacı arayüzü işaret etmektir.
- Hücre içi yapılar aynı mantıkla: zar `clearcoat 1 / roughness .18`, çekirdek
  `roughness .5` + `bumpMap` (kromatin), mitokondri `roughness .38` + `sheen .4`,
  lipid damlası `roughness .12 / clearcoat 1`.
- Renk nesnenin içinden gelir: Kelch kanatları, propeller ekseni etrafındaki
  açıya göre altı soluk pigmentten birini alır
  (`#2E7F7A #6F9A5B #D2A653 #C8713E #9C5A86 #4E6E9E`), dikişlerde yumuşak
  karışır ve merkeze doğru `#EFE9DD`'ye açılır. Doku haritası, çıkartma, logo yok.
- Yüzeyin 0.045 yarıçap dışında, seyrek noktalı bir kabuğu var:
  `PointsMaterial`, `size .026`, `opacity .34–.52` arasında yavaşça nefes alır.

**Post-process** (sırası önemli)
- `N8AO`: `aoRadius .35–.6`, `intensity 1.8–2.2`, `color #2a2622`. Derinliği bu
  verir; cilanın asıl işi buradadır.
- `Bloom`: `luminanceThreshold .92`, `intensity .12`. Yani neredeyse kapalı.
  Bloom'u yükseltmek bu sayfadaki en tipik bozma hatasıdır.
- `SMAA`.
- `ContactShadows`: `opacity .28`, `blur 2.6`, `color #3b342c`. Sert gölge yok.

**Etkileşim**
- Sürükleme 0.0075 rad/px; bırakınca atalet `exp(-dt*3.2)` ile sönümlenir.
- 2600 ms dokunulmazsa saniyede 0.11 radyan sürüklenme başlar. Daha hızlısı
  "dönen logo" olur.
- Fare sayfanın neresindeyse nesne oraya hafifçe bakar (yaw 0.22, pitch 0.14).
- Pitch `±0.7` ile sınırlıdır; nesne hiçbir zaman ters dönmez.
- Hero kaydırılıp çıkarken nesne 1.1 radyan döner, 0.55 yükselir, 1.4 geri çekilir.
- Ok tuşlarıyla da döner; `role="img"` ve bir `aria-label` taşır.

---

## 7. Etiketler ve iğneler

3B nesnenin üstündeki etiketler drei `Html` ile konur, modele değil sahnedeki
sabit noktalara bağlanır: `pointer-events: none`, mono yazı tipi, küçük punto,
etiketten nesneye tek bir saç teli çizgi. Kutu, balon, ok ucu, gölge yok.

---

## 8. Performans ve erişilebilirlik

- Görüş alanından çıkan canvas `frameloop="never"`e düşer.
- WebGL yoksa metin bir yedek bloka düşer ve yapıyı PDB'de açan bir bağlantı verir.
- Klavyeyle gezilebilir: her sekme listesi `role="tablist"`, ok tuşları, `Home`,
  `End`; dokunma hedefleri en az 48px.
- Kontrast WCAG AA. Soluk mürekkep (`#575550`) kâğıt üzerinde en küçük punto için
  bile geçer; daha açık bir gri kullanılmaz.

---

## 9. Kabul kriterleri

Bir cila denemesini kabul etmeden önce:

1. Ekran görüntüsünü gri tonlamaya çevir. Kompozisyon hâlâ okunuyor mu? Renk
   olmadan çöküyorsa renge yaslanmış demektir.
2. Sahnede parlayan tek şey bağlanan peptit mi?
3. Zemin hâlâ kâğıt rengi mi, nesnenin altında yansıma var mı?
4. Hiçbir yüzey metalik ya da camsı görünüyor mu?
5. Hiç kimse dokunmazken sayfada kaç şey oynuyor? Cevap ikiden fazlaysa fazla.
6. `prefers-reduced-motion` açıkken sayfa durağan ve eksiksiz mi?
7. Şemaların içinde yazı kaldı mı? Kalmamalı.
8. Yeni bir renk, yeni bir yazı tipi, yeni bir köşe yarıçapı eklendi mi?
   Eklendiyse gerekçesi nedir?

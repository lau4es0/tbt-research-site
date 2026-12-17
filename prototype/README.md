# TBT Research Group

## İki dilli araştırma prototipi

Ana sayfa, `/research/`, `/methods/` ve `/gallery/` bu paketin içindedir. TR ve EN metinleri Astro tarafından oluşturulur. Depo kopyasında [ana devir notu](../handoff.md) ve ekran görüntüleri de bulunur.

## Çalışma alanları ve yöntemler

ZIP’i bütünüyle çıkardıktan sonra `prototype/Akis.html` dosyasını açın. Bu kurulum gerektirmeyen önizleme iki metni art arda gösterir. Ana sayfaya giden bağlantılar bu kopyada yer almaz. Görseller, yazı tipleri ve dil seçimi için `public/` ve `src/` klasörlerini yanında tutun.

Sitede Araştırma menüsü `/research/` sayfasına gider. Dört başlıktan ilgili yönteme ve ana sayfadaki örneklere geçilebilir. `/methods/` ayrı bir sayfadır. İki sayfa aynı bölüm dizinini ve yerleşimi kullanır. Metinler `src/i18n/dict.ts` içinde, sıralama ve bağlantılar `src/data/chapters.ts` içindedir. Yöntem bağlantıları genel okuma önerileridir. Belirli bir çalışmanın deney protokolünü tarif etmez.

## Gözlem Sanatı

ZIP’in tamamını çıkarın ve `prototype/Galeri.html` dosyasını bir tarayıcıda açın. Kurulum gerekmez. Bu önizleme aynı klasördeki `public/` ve `src/` dosyalarını kullanır. `npm run build` ve ardından `npm run portable` ile yenilenir.

Dört temsili suluboya sırasıyla mikroglia, hücre göçü, sferoidin kenarı ve normal prostat dokusunu gösterir. [Mikroglia ve sferoid](../docs/sanat/gozlem/README.md) yapay zekâ ile üretilen çizimlerdir. Belirli bir deneye ait değiller. Hücre ve prostat görselleri için aşağıdaki kaynak notlarına bakın. Sıra ve kadrajlar `src/data/gallery.ts`, iki dilde metinler `src/i18n/dict.ts` içindedir.

Her eserin altında bir soru var. Soruyu açmak kısa gözlem notunun yerinde bilimsel yanıtı gösterir. İlk iki yanıt ilgili yayınlara gider. Şekil numaraları makalede bakılacak yeri gösterir. Çizimler bu makalelerdeki deney görüntüleri değildir. Makale adresleri `src/data/publications.ts` kayıtlarından okunur.

Bir eseri seçince tamamını görebilirsiniz. Tıklayarak ya da + ve − ile büyütün, sürükleyerek veya ok tuşlarıyla ayrıntıları izleyin. 0 ile sığdırın, Esc ile kapatın. Galeride sağ ve sol oklar eser değiştirir. Büyütme özgün piksel sayısını artırmaz.

## Ana sayfa

Öncelik *in vitro*, ardından *in silico* ve *in vivo*. İlk tasarımdaki %50, %40 ve %10 ağırlıkları anlatımdaki önceliği gösteriyor. Son düzenlemede histoloji büyütüldü. Bölüm yükseklikleri bu yüzdelere sabitlenmiyor. Hücre göçünden sonra sferoidin kenarı, mikroglia ve normal prostat kesitinden uyarlanan suluboya gelir. Koyu zemindeki moleküler yüzey bu diziyi tamamlar. Ölçüler `src/styles/main.css` içinde `#findings`, `--measure` ve `#in-vivo` üzerinden ayarlanır.

Açılıştaki molekül görselleri bir projeyle ilişkilendirilmez. Yöntemler dört genel soruyla özetlenir. Üç seçili yayının bulgusu ilk bakışta görünür. Başlıkları açınca kısa bir okuma ipucu, özgün makale adı ve DOI bağlantısı görünür. İlk iki yayından doğrudan Şekil 3A’daki hücre görüntülerine ve Şekil 5a’daki temas karşılaştırmasına geçilebilir. Mikroglia çalışmasının özetinde makalenin 2B paneline atıf yapılır. Diğer yayınları listeye eklemek için “Diğer yayınları göster” düğmesini kullanın. Yayın arşivi Google Scholar'a gider. Konfokal inceleme dosyaları pakete dahil edilmedi.

Arama motoru indekslemesi kapalı bir prototiptir. Canlı sitedeki eski sayfaları değiştirmez. Yayın öncesinde kurumsal gereklilikleri ve mevcut yönlendirmeleri ayrıca gözden geçirin.

## Geliştirme

Prototipin önceki sürümünde Node.js 24 ve npm 11 kullanıldı.

```sh
npm ci
npm run dev
```

## Derleme

```sh
npm run build
npm run portable
```

- İlk komut Astro denetimini ve statik derlemeyi çalıştırır. `dist/` içeriği bir web sunucusunun kökünde çalışır. Yerel sunucuda görmek için `npm run preview` kullanılabilir.
- İkinci komut son derlemeyi `portable/TBT.html` dosyasında toplar. Bu dosyanın yazı tipleri, 3B modelleri, animasyonu ve yayın şekilleri gömülüdür. Taşınabilir sürümde çalışma alanları `#research`, yöntemler `#methods`, galeri `#gallery` ile aynı dosyada açılır. Makale ve site bağlantıları internet erişimi gerektirir.
- Kaynak kod paketine `node_modules`, `dist`, `.astro` ve `portable` dahil edilmedi.

Sayfa yapıları `src/pages/index.astro` ve `src/pages/methods.astro`, çeviriler `src/i18n/dict.ts`, ekip ve yayın bilgileri `src/data/` altındadır. Sayfa Türkçe açılır ve ziyaretçinin son seçtiği dili tarayıcıda saklar.

## Ekip ve portreler

`src/components/Team.astro` mevcut yedi fotoğrafı kullanır. İmleç üzerinde durunca renkler görünür. Dokunarak ya da klavyede boşluk tuşuyla özgün kadraja geçilebilir. Fotoğraf dosyaları değiştirilmedi. Prof. Dr. Tuğba Boyuneğmez Tümer'in eğitim ve araştırma yılları önceki siteye ait `site/src/data/leader.ts` dosyasından alındı.

## Açılış ve etkileşim

İki şerit görünümü açılışta 12 saniyede bir yumuşak geçişle birbirinin yerini alır. İlk görünümde protein adları, kodları ve açıklamaları yer almaz. Kaynaklar aşağıda verilmiştir. Geçişler ve oynatma denetimleri `src/lib/behaviour.js` içinde tanımlanır.

Masaüstünde imleci yapının üzerine getirin veya Tab tuşuyla odaklanın. Ok simgesi diğer yapıyı gösterir. Oynatma düğmesi geçişleri ve kamera hareketini durdurur ya da başlatır. Çizime tıklayınca veya telefonda dokununca tam renkli 3B görünüm ve kontroller açılır. Çarpı simgesiyle tekrar arka plan görünümüne dönebilirsiniz.

Elle seçim veya 3B inceleme otomatik geçişleri durdurur. Sayfa gizlendiğinde, görsel ekrandan çıktığında veya bir kaynak penceresi açıkken hareket durur. Hareketi azaltma veya veri tasarrufu etkinse otomatik oynatma kapalı başlar. Görsellerdeki hareket yalnızca bakış açısı veya kadraj değişimidir.

3B incelemede sürükleyerek veya yön tuşlarıyla modeli döndürebilirsiniz. Yakınlaştırma için + ve −, başlangıç açısı için Home, çıkış için Esc kullanılabilir. Tek bir WebGL 2 tuvali üç görünüm arasında paylaşılır. `src/components/Spatial.tsx` yalnızca tarayıcıda yüklenir. Web sürümünde sıkıştırılmış geometri dosyaları ilk etkileşimde istenir. WebGL yalnızca bakış açısı veya ekran değiştiğinde kare çizer. Etkileşimli görünüm desteklenmiyorsa temel görseller korunur.

## Görseller ve kaynaklar

### 3WN7 · KEAP1–NRF2

Fukutomi ve arkadaşları, *Molecular and Cellular Biology*, 2014. [PDB 3WN7](https://www.rcsb.org/structure/3WN7) · [Makale](https://doi.org/10.1128/MCB.01191-13)

Kristal yapının A ve B zincirleri kullanıldı. Koyu şerit KEAP1’in Kelch bölgesini, bakır şerit NRF2’nin bağlanan peptidini gösterir. Şerit geometrisi PDB koordinatlarından PyMOL ile çıkarıldı. Etkileşimli görünüm için ağ sadeleştirilip sıkıştırıldı. Kısa kamera hareketi önceden hesaplandı.

### 1PIN ve PIN1–NRF2 çalışması

Ozleyen ve arkadaşları, *Scientific Reports*, 2025. [Makale](https://doi.org/10.1038/s41598-025-89342-0) · [Şekil 2](https://www.nature.com/articles/s41598-025-89342-0/figures/2) · [Şekil 5](https://www.nature.com/articles/s41598-025-89342-0/figures/5) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Açılıştaki ikinci yapı 1PIN’in A zinciridir. Hem kamera hareketi hem de etkileşimli şerit görünümü aynı yapıya dayanır. Bakır renk WW bölgesini vurgular. Kristalde çözülmemiş kalıntılar eklenmedi.

In silico bölümündeki “Şekil 2c” düğmesi yayındaki hesaplamalı PIN1–NRF2 bağlanma modelinin özgün panelini gösterir. “Tüm şekil” ile orijinal şekil bütünüyle görüntülenebilir. Şekil 5a’da soldaki peptit seçimi değişirken ortak temaslar sağda sabit kalır. Görünümler, 1768 × 2363 piksellik özgün şeklin aynı ölçekteki kesitleridir. Kaynak dosya değişirse `main.css` içindeki `.pin-field` kadrajlarını denetleyin. “Tüm şekil” ile makaledeki diğer panellere de ulaşılır. Araştırmacılar hesaplamalarında AlphaFold AF-Q13526-F1 modelini kullandı.

Ranganathan ve arkadaşları, *Cell*, 1997. [PDB 1PIN](https://www.rcsb.org/structure/1PIN) · [Makale](https://doi.org/10.1016/S0092-8674%2800%2980273-1)

Koyu zeminli araştırma bölümünde Şekil 5a’da bildirilen yedi ortak temas kalıntısının konumları 1PIN yüzeyinde bakır renkle gösterildi. Bunlar Ser16, Arg17, Ser18, Tyr23, Ser32, Gln33 ve Trp34. PIN1 geometrileri PyMOL ile A zincirinden çıkarıldı. Sabit yüzey görünümü Blender Cycles ile hazırlandı. “3B incele” ile açılan görünümde “Temaslar” düğmesi bakır vurguyu açıp kapatır. Molekülün geometrisi aynı kalır.

### Hücre göçü

Dönmez ve arkadaşları, *ACS Bio & Med Chem Au*, 2024. [Makale](https://doi.org/10.1021/acsbiomedchemau.4c00027) · [Şekil 3](https://pmc.ncbi.nlm.nih.gov/articles/PMC11342340/#fig3) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Hücre göçünü gösteren suluboya, yapay zekâ ile oluşturulmuş temsili bir illüstrasyondur. Masaüstünde sağ kenar boyunca bölümün tamamını kaplar. Dar ekranlarda metnin altında özgün en boy oranıyla tam genişlikte gösterilir. %58 değeri makaledeki 48. saat karşılaştırmasından alınmıştır. “Şekil 3’ü aç” düğmesiyle mikroskop görüntüleri ve sonuçlar yayımlandığı biçimiyle incelenebilir.

“Karşılaştır” sekmesinde `pc3.png` üzerinde dört eşit 120 × 110 piksellik alan görünür. Görüntüler Şekil 3A’nın kontrol ve 5,9 µM SelB‑1 gruplarından alınmıştır. Sütunlar grupları, satırlar başlangıç ve 48. saat görüntülerini gösterir. Sarı çizgiler özgün şekle aittir. Yüzde, makalenin sonuç metninden gelir. Kadrajlar `src/components/CellStudy.astro` içindedir.

### Histoloji ve In vivo

Mikael Häggström, M.D., 4 Ocak 2024. [Histology of normal prostate](https://commons.wikimedia.org/wiki/File:Histology_of_normal_prostate.jpg), Wikimedia Commons, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Özgün H&E mikrografının 2048 × 1532 piksel boyutundaki JPEG dosyası `public/art/prostate-he.jpg` olarak aynen saklandı. SHA-1 özeti `93f4ff9acbe23ba580d764a15c7cb3d386b216aa`.

`public/art/prostate.webp` bu kesitin yerleşimini izleyen, yapay zekâ ile hazırlanmış 1448 × 1086 piksellik bir suluboyadır. Depodaki tam çözünürlüklü PNG çizim `docs/sanat/prostat-suluboya.png` yolundadır. Bezlerin kıvrımları ve pembe stroma kompozisyona yön verir. Hücresel ayrıntılar yorum içerir. Suluboya uzman doğrulaması almadı. Görseller TBT verisi, prostat kanseri kesiti ya da bir hayvan deneyinden elde edilen sonuç olarak sunulmamalıdır.

Görsele veya “Prostat dokusu · H&E suluboyası” düğmesine basınca karşılaştırma penceresi açılır. “Suluboya” ve “Özgün H&E kesiti” arasında geçerken büyütme ve kaydırma konumu korunur. İki görüntü piksel düzeyinde eşleştirilmedi. Mikrograf, web sürümünde pencere açılana kadar yüklenmez.

### Diğer içerik

In vivo alanı grubun mevcut model sistemleri açıklamasını özetler. Burada herhangi bir bileşik için hayvan çalışması sonucu ileri sürülmez. Ekip fotoğrafları ve yayın listesi mevcut site kaynaklarından alınmıştır. Albert Sans ve Newsreader yazı tiplerinin SIL Open Font License belgeleri `public/fonts/` içinde ve taşınabilir HTML dosyasının sonunda yer alır.

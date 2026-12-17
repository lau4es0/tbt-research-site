# TBT Research Group · çalışma devri

**Yeni sohbette işe buradan başlayın.** Bu repo kopyasındaki güncel site `prototype/` klasöründedir. Önce [üç araştırma bölümüne birlikte bakın](docs/gorunumler/hesaplama.jpg), [açılışı](docs/gorunumler/acilis.jpg) ve [mobil dokuyu](docs/gorunumler/doku-mobil.jpg) inceleyin. Ardından [prototip notlarını ve görsel kaynaklarını](prototype/README.md) okuyun. Kullanıcıyla Türkçe konuşun. Çalışma bir sanat yönetimi prototipidir. Canlı tbtresearch.org değiştirilmedi.

## Tek dosyada tam önizleme

Depo kökündeki `TBT.html`, bu daldaki prototipin Türkçe ve İngilizce çevrimdışı önizlemesidir. Tek başına indirip tarayıcıda açabilirsiniz. Model verileri, videolar, çizimler, portreler ve yazı tipleri gömülüdür. Makaleler ve dış bağlantılar için internet gerekir. Galeri ve okuma sayfaları aynı dosya içinde açılır.

Bulut bilgisayarı çevrimdışıyken şablonlardan hazırlanmıştır. Astro derlemesi yapılmadı. 3B görüntüleyici bu kopyada doğrudan başlatılır. Yeni çalışmalar için `prototype/src/` kaynaklarını kullanın. Çalışır ortamda `prototype/` içinde `npm ci`, `npm run build`, `npm run portable` ile üretin ve `portable/TBT.html` çıktısını kontrol edin. Kaynak değişince kökteki kopya otomatik güncellenmez.

## Ziyaretçinin seçtiği yollar

`prototype/src/components/Discovery.astro` açılışın ardından endotel, tek hücrede senesens ve T hücresiyle tümör hücresinin karşılaşması arasında seçim sunar. 01 ve 02 resim üzerinde aynı numaralı sorulara karşılık gelir. Şekilden senesens tanısı çıkarılmamalıdır. Üç yeni suluboya yapay zekâ ile hazırlandı. Bunlar araştırma verisi değildir. Kamuya açmadan önce grubun bilimsel incelemesini yapın. Hiçbir proje ayrıntısı eklemeyin.

`prototype/public/art/` özgün PNG dosyalarını içerir. Kök TBT.html dosyasına aynı piksel boyutlarında JPEG kopyaları gömüldü. Bağlantılar, dosya yapısı ve seçim mantığı tarayıcı dışında denetlendi. Bulut ortamı henüz kullanılamıyor. Derleme ve gerçek tarayıcı testi bekliyor.

## Hareket ve inceleme

Açılışta viewer.js, keap.buf ve fold.buf yapılarını etkileşimli incelemeyle ortak bir WebGL2 tuvalinde döndürür. Kamera açısı geçen zamandan hesaplanır. Otomatik geçiş 22 saniyede bir gerçekleşir. Donanım zorlandığında piksel sayısı azalır. İki eski video 24 kare/sn, yalnızca yedek olarak 1× hızda oynar. Önceki 0,72× ayarı saniyede yaklaşık 17 farklı kare gösteriyordu. Simüle edilmiş 30, 60 ve 120 Hz zaman damgalarında aynı açı ve duraklatma doğrulandı. Bu bir gerçek cihaz performans ölçümü değildir. Hareketi azaltma tercihi otomatik oynatmayı ve kaydırma animasyonlarını kapatır. Hücre göçünde imlece bağlı kadraj, sferoid ve mikrogliada ise tıklayıp büyütülebilen ortak bir pencere kullanılır. PIN1 için 3B görünümü açtıktan sonra Yüzey, Şerit ve Temaslar arasında geçiş yapılabilir. Yüzey ve temaslar aynı contact.buf dosyasını kullanır. Şerit fold.buf dosyasından gelir. Farklı temsillerin konumlarının birebir örtüştüğü varsayılmamalıdır.

Bu turda da bulut ortamı başlamadı. Derleme, gerçek cihazda WebGL ve klavye, dokunma, azaltılmış hareket kontrolleri hâlâ bekliyor. Çevrimdışı TBT.html dosyası güncellendi.

## Ana sayfada yeni akış

Açılış, renkler, yazı tipleri ve özgün suluboyalar korundu. Hücre göçü sorusunun ardından #gap-result bölümünde 48. saat bulgusu yer alıyor. %58, kontrol grubuna göre boşluğun kapanmasındaki azalmayı ifade ediyor. Başlangıç ve 48. saat seçimi, yayımlanmış Şekil 3A'dan eşit ölçekte kesitleri gösteriyor. Hem bu karşılaştırma hem de iletişim kutusu için koordinatlar `prototype/src/data/cellFields.ts` içinde. Sferoidin kenarı yatay kadrajda, mikroglianın tam resmi ise açılır bir bulguyla sunuluyor. Doku görselinin sağdaki alanına tıklamak özgün mikrografı da içeren görüntüleyiciyi açar.

Bu turda tek dosya ve Astro kaynakları birlikte düzenlendi. Gömülü dosyaların aynı kaldığı, bağlantı hedefleri, HTML yapısı ve betiklerin sözdizimi denetlendi. Ortam açılmadığı için derleme ve tarayıcı testleri bekliyor. Özellikle iki dilde zaman seçimini, mikroglia açıklaması açıkken metnin resimle ilişkisini ve H&E tıklama alanını kontrol edin. Önceki ekran görüntüleri ve Akis.html yeni düzeni yansıtmıyor.

## Uzun sayfa düzeni · kurtarma-ekip

Yön, aşağı doğru kesintisiz okunan uzun bir sayfa. Açılıştaki üç bağlantı ilgili bölümlere kaydırır. Ana sayfada hücre göçünden sonra sferoid ve mikroglia çalışmaları, ardından H&E ve moleküler model gelir. Sferoid bir araştırma sorusunu, mikroglia yayımlanmış bir bulguyu temsil eder. Her iki suluboya da temsili olarak işaretlendi. Yeni deney verisi eklenmedi.

Kaynak ZIP’ini tamamen çıkarıp `prototype/Akis.html` ile araştırma ve yöntemler akışını okuyabilirsiniz. Sitede bu iki metin ayrı sayfalardır. Bu önizleme dizin, görseller, sayfa içi bağlantılar ve dil seçimini içerir. İlk kopya kaynak şablondan hazırlandı. Bir sonraki çalışır ortamda `npm run build` ve `npm run portable` ile yenileyin. Özellikle küçük ekranları, masaüstünde mikroglianın sağındaki yazı alanını ve tek dosya sürümündeki bölüm bağlantılarını kontrol edin. Bu düzenleme sırasında derleme ve tarayıcı testi yapılamadı. Önceki ekran görüntüleri bu değişiklikleri içermiyor.

## Gözlem Sanatı · kurtarma-ekip

Kaynak arşivini bütünüyle çıkardıktan sonra `prototype/Galeri.html` dosyasını açın. Bu çevrimdışı önizleme yalnızca galeriyi gösterir. Prototipteki `/gallery/` sayfasına menüden veya ekip bölümünün altından ulaşılır. Taşınabilir TBT.html içinde bağlantı `#gallery` olur.

[Mikroglia ve sferoidin kenarı](docs/sanat/gozlem/README.md), hücre göçü ve mevcut genel prostat çizimiyle birlikte gösterilir. Eski TBT.html içindeki üç özgün yakın plan hâlâ eksik. Kullanıcının tercih etmediği yeni yorumları bunların yerine koymayın. Seçki yapay zekâ ile üretilmiş temsili suluboyalardan oluşur. Yayınlanmamış konfokal görüntüler kullanılmadı.

Her eserin altında Türkçe ve İngilizce açılır bir soru bulunuyor. İlk iki soru ilgili makalelere yönlendiriyor. Mikroglia yanıtı için Şekil 2B, hücre göçü için Şekil 3A ve makalenin sonuç metni kullanıldı. %58 değeri kapanan alanın kontrol grubuna göre göreli farkıdır. Sferoid ve H&E notları genel bilgi verir. Bu iki notu grup bulgusu olarak sunmayın.

İçerik ve kadrajlar için `prototype/src/data/gallery.ts` ve `prototype/src/i18n/dict.ts` dosyalarına bakın. Galeri eklenirken çalışma ortamı çevrimdışıydı. Bir sonraki çalışır ortamda `prototype/` içinde `npm ci`, `npm run build` ve `npm run portable` çalıştırın. Özellikle mobil yatay/dikey kadrajı, dokunarak büyütmeyi ve tek dosyada geri dönüşü kontrol edin. Canlı siteyi değiştirmeyin.

## Özgün görseller

Kullanıcı, kendi paylaştığı çevrimdışı `TBT.html` sürümünün görsellerini tercih etti. Sonradan üretilen üç JPEG yalnızca taslak. Görselleri yeniden üretmeyin. Önceki HTML içindeki özgün dosyaları ve kadrajları kullanın. Güncel ekip bölümünü ve hücre göçü karşılaştırmasını koruyun.

Bu seçim kaydedildiğinde sohbetteki ek henüz okunamamıştı. Aktarımın tamamlandığını doğrulamak için prototipin görselleriyle kaynak HTML içindeki görsellerin dosya içeriklerini karşılaştırın. Kaynak HTML’yi çalıştırmadan, gömülü görselleri doğrudan ayıklayın. Dosyalar gerektiğinde [TBT-Gorseller.html](studies/TBT-Gorseller.html) ile de yerel olarak alınabilir. Aracı indirip tarayıcıda açın ve eski HTML’yi seçin. Araç, `#in-vivo` içindeki görselleri işaretler. Önizlemeleri kontrol edip gerekirse diğerlerini seçin. ZIP, seçilen görsellerin gömülü dosya biçimini korur. Görsellerin açıklamalarını, sırasını ve kaynaklarını asıl HTML üzerinden doğrulayın.

## Kurtarma dalı

Bu sürüm, `suluboya` dalının `953500ce` kaydından oluşturulan `kurtarma-ekip` dalında bulunuyor. Ana tasarımın bakır ve kırık beyaz renkleri korunuyor. Eski ekran görüntüleri, ekibin ve hücre göçü penceresinin yeni hâlinden önce çekildi.

- **Ekip** bölümünde Prof. Dr. Tuğba Boyuneğmez Tümer’in eğitim geçmişi Türkçe ve İngilizce olarak iki cümlede özetleniyor. İsimle birlikte bir yöneticilik etiketi kullanmayın. Bir portreye dokunarak özgün rengi ve kadrajı görebilirsiniz.
- **Hücre göçü** bölümünde çizime basınca suluboya açılır. “Karşılaştır” seçeneği Şekil 3A’daki kontrol ve SelB‑1 gruplarını başlangıçta ve 48. saatte yan yana gösterir. “Şekil 3’ü aç” özgün şekle gider.
- **[Alternatif doku çalışmaları](docs/sanat/README.md)** arşivde duruyor. Prostat, arteriyol ve beyincik için 1536 × 1024 piksellik üç yeni JPEG `docs/sanat/` içinde. Bunlar eski dosyaların birebir kopyası değil. Çizimler henüz prototipe eklenmedi. H&E boyamasından esinlenen bu üç yorumu gerçek bir kesitle bire bir karşılaştırılabilir gibi sunmayın. Bu dalda mevcut genel prostat suluboyası ile H&E mikrografı korunuyor. Önceki özel çalışma ortamındaki `TBT-Hucre-Devir.zip` veya `TBT-Hucre-Devir.bundle` bulunursa önce `docs/sanat/`, `prototype/public/art/`, `Tissue.astro`, `tissues.ts` ve ilgili metin ve etkileşimleri karşılaştırın. Yeni ekip bölümünü koruyun. Çizimler deney verisi değildir.

## Prostat görseli

Kullanıcı, hücre göçü suluboyasındaki kadar güçlü bir kompozisyon ve bir doku uzmanının tanıyabileceği prostat mimarisi istedi. Son sürümde eski retina şeridi kaldırıldı. **Normal prostat H&E kesitinden uyarlanan suluboya** büyütüldü. Bu bölümde yeni bir deney sonucu açıklanmıyor. Son tasarım henüz kullanıcı veya histoloji uzmanı tarafından onaylanmadı.

- [Suluboya](docs/gorunumler/doku-suluboya.jpg) ve [özgün kesit](docs/gorunumler/doku-kesit.jpg) aynı pencerede karşılaştırılır. Sayfada görsele dokunun. “Büyüt” ile yakınlaşıp iki seçenek arasında geçin. Esc pencereyi kapatır.
- Özgün mikrograf [Mikael Häggström, Histology of normal prostate, 2024](https://commons.wikimedia.org/wiki/File:Histology_of_normal_prostate.jpg) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Dosyası [prostate-he.jpg](prototype/public/art/prostate-he.jpg). Yayımlanmış kaynak, TBT deneylerinden bağımsızdır. *In vitro* başlığındaki prostat kanseri hücreleriyle, bir tümör kesitiyle veya bir hayvan çalışmasının sonucuyla karıştırmayın.
- [Çizimin PNG aslı](docs/sanat/prostat-suluboya.png) ve [web sürümü](prototype/public/art/prostate.webp) yapay zekâ ile hazırlandı. Gerçek kesitteki soldan giren bez, üst sağdaki dallanan yapı, orta sol alttaki küçük profil ve pembe fibromüsküler stroma kompozisyonu belirledi. Hücre göçündeki [mavi suluboya](prototype/public/art/cells.webp) kâğıt ve boya referansı oldu. Açık alanlar, ince gül kurusu fırça izleri ve mor çekirdekler korunmalı. Çekirdekler ve lümen sınırları birebir kopyalanmadı. Çizimi ölçüm veya tanı için kullanmayın.
- Sıradaki tasarım değerlendirmesi, bu iki suluboyanın birlikte nasıl okunduğu ve H&E kadrajının bilimsel güvenilirliği. Kullanıcı isterse histoloji uzmanının geri bildirimiyle, aynı gerçek referansa dönerek düzenleyin. Yeni bir hayalî bez dokusu üretmeyin. Kullanıcı sonraki adımı belirtmediyse önce mevcut görünümü gösterin. Büyük bir tasarım değişikliğini veya yayını kendiliğinizden başlatmayın.

## Yeni hesaba aktarma

[Kaynak ZIP’ini indir](https://github.com/lau4es0/tbt-research-site/archive/refs/heads/kurtarma-ekip.zip). Özel depoya erişimi olan GitHub hesabında oturum açmak gerekir. ZIP’i açtığınızda kökteki `handoff.md` ve `prototype/` klasörüyle devam edin. Özel kodu ve geçmişi herkese açık paylaşmayın.

Git geçmişi için depoyu yeni bir klasöre klonlayabilirsiniz.

```sh
git clone --branch kurtarma-ekip https://github.com/lau4es0/tbt-research-site.git tbt
cd tbt
git status --short --branch
```

## Yerel çalıştırma

Depo kökünden Node.js 24 ve npm 11 ile çalışın. Kilit dosyası `prototype/package-lock.json` içindedir.

```sh
cd prototype
npm ci
npm run dev
```

Ana sayfa `/`, çalışma alanları `/research/`, yöntemler `/methods/`, galeri `/gallery/`. Değişikliklerden sonra aynı klasörde çalıştırın.

```sh
npm run build
npm run portable
```

İlk komut Astro denetimini ve dört statik sayfanın derlemesini yapar. İkincisi çevrimdışı açılabilen `portable/TBT.html` dosyasını üretir. Bu sürümde `#research`, `#methods` ve `#gallery` ayrı görünümleri açar. ZIP’te `node_modules`, `dist`, `.astro` ve `portable` yoktur. Geliştirme ve derleme `prototype/` içinde yapılır.

## Repo haritası

| Yol | İşlev |
|---|---|
| `prototype/src/pages/index.astro` | Açılış, araştırma bölümleri, yayın seçkisi, ekip ve iletişim. |
| `prototype/src/components/ReadingPage.astro` | Araştırma ve yöntemler sayfalarının ortak düzeni. Bölüm sıraları ve bağlantılar `prototype/src/data/chapters.ts` içinde. |
| `prototype/src/components/Tissue.astro` | H&E metni, görseli, kaynak ve karşılaştırma penceresi. |
| `prototype/src/components/Team.astro` | Portreler, eğitim geçmişi ve akademik profiller. |
| `prototype/src/components/CellStudy.astro` | Hücre göçü suluboyası, Şekil 3A karşılaştırması ve özgün Şekil 3. |
| `prototype/src/components/Diagram.astro` | PIN1 makalesinde Şekil 2c ve 5. |
| `prototype/src/styles/main.css` | Tipografi, renk değişkenleri, `#in-vivo`, `.tissue-art`, `#micrograph`, azaltılmış hareket ve mobil düzen. |
| `prototype/src/i18n/dict.ts`, `components/Text.astro` | Türkçe ve İngilizce içerik. Yeni görsel açıklamaları için ilgili sayfadaki `window.pairs` ve `data-alt` eşleşmesini de kontrol edin. |
| `prototype/src/lib/behaviour.js`, `navigation.js` | Şekiller, büyütme, doku karşılaştırması, atlas, menü ve dil seçimi. |
| `prototype/src/components/Protein.astro`, `Spatial.tsx`, `prototype/src/lib/viewer.js` | Yapısal görseller, WebGL etkileşimi ve sahne yönetimi. |
| `prototype/scripts/portable.mjs` | Çevrimdışı HTML üretimi. Yeni dosya türü veya yol eklenirse gömme işlemini sınayın. |
| `site/`, kökteki `public/`, `wrangler.jsonc` | Önceki V6 kaynakları, eski derlenmiş site ve dağıtım ayarları. Bu çalışmada korunuyor. |
| `docs/v6-handoff.md`, `site/DESIGN.md`, `PRODUCT.md`, `GEMINI.md` | Önceki sürümün bağlamı. Eski tasarım notlarıyla yeni tercihleri karıştırmayın. |

## Sanat yönetimi ve içerik kararları

- Öncelikli ziyaretçi araştırmayı ve bulguları anlamak istiyor. TBT bir deneysel araştırma grubu. *In vitro*, *in silico* ve *in vivo* aynı laboratuvarda bir arada. PIN1 güncel bir araştırma konusu, grubun tek kimliği değil.
- Kullanıcının verdiği yaklaşık ağırlıklar *in vitro* %50, *in silico* %40, *in vivo* %10. Sonrasında doku bölümünün büyütülmesini istedi. Bu yüzden oranlar artık sabit yükseklikler değil. 1440 × 900 ekranda doku yaklaşık 662 × 403 piksel alan kaplıyor. 700 piksel ve altında metnin altına, tam genişliğe geçiyor.
- Üç satırlık [açılışta](docs/gorunumler/acilis.jpg) *In vitro* bakır, italik ve alt çizgisiz. Üniversite adını açılışa taşımayın. Newsreader ve Albert Sans, açık kâğıt, koyu mürekkep ve bakır tonu korunuyor. [İkinci protein](docs/gorunumler/acilis-ikinci.jpg) yumuşak geçişle geliyor. Açılışta ad, kod, kaynak satırı ve sürekli görünen denetim paneli yok.
- 3WN7, KEAP1’in ilgili bölgesini ve NRF2 peptidini içeriyor. 1PIN tek başına PIN1. PIN1–NRF2 için yayımlanmış hesaplama Şekil 2c’de. Koyu bölümdeki 1PIN yüzeyinde bakır temas vurgusu açılıp kapanır. Biyolojik yapıları rastgele geometrilerle taklit etmeyin. Aynı anda tek WebGL tuvali çalışır. Azaltılmış hareket ve görünüm dışında durma korunmalı.
- [Hücre göçü](docs/gorunumler/hucre-gocu.jpg) sağ yarıyı üstten alta dolduruyor. [Telefonda](docs/gorunumler/hucre-gocu-mobil.jpg) metnin altında tam genişlikte. Suluboya temsili. Mikroskop görüntüleri “Şekil 3’ü aç” düğmesinde. %58 sonucu yalnızca yayındaki 48. saat karşılaştırmasına ait.
- Tekrarlanan kartlar, hazır bilim ikonları, göstermelik grafikler ve gereksiz hareket eklemeyin. Bir illüstrasyondan sonra bir makaledeki özgün veriyi incelemek mümkün olsun. Sferoid illüstrasyonu ertelendi.
- Ana sayfada [üç yayın özeti](docs/gorunumler/yayinlar.jpg) ve DOI bağlantıları var. Yöntemleri ayrı tutun. Proje aşamaları, yöntemlerle eşleştirilmiş araştırma planları, iç envanter, bütçeler, taslak başvurular ve yayımlanmamış bileşik kodları sitede yer almamalı. Kullanıcı özellikle gruba ait ayrıntıları azaltmak istedi. Doğrulanmamış dergi çeyreklerini eklemeyin.

## Konfokal görüntüler ve doku

Kültürdeki endotel hücreleri *in vitro* kapsamına giriyor. Yayımlanmamış görüntüler, bunlardan alınan kesitler ve sonuçlar projenin dışında tutuluyor. Kullanıcı bunları inceleme için paylaşsa bile depoya eklemeyin veya yayımlamayın. Ana sayfadaki hücre göçü bulgusunun kaynak görseli korunuyor. *In vivo* bölümündeki H&E kesiti için kaynak, lisans ve kullanım bilgisi `prototype/README.md` dosyasında bulunuyor.

Kökte `node studies/pack.mjs` komutu, tarayıcıda yerel kadraj ve renk karşılaştırması için `studies/Konfokal.html` dosyasını oluşturur. Bu araç Astro derlemesinin dışında tutuluyor. H&E renkleri yalnızca görsel referans olarak gösteriliyor. Araç seçilen PNG, JPEG veya WebP dosyasını kaydetmiyor, ağ üzerinden göndermiyor ve renklendirmiyor.

Kökte `node studies/pack.mjs --folder` çalıştırmak `studies/Klasor.html` üretir. Bu ayrı çevrimdışı araç, seçilen klasördeki LIF dosyalarının konumunu kullanıcıya gösterir. TIFF ve BigTIFF dizinleri ile OME ve ImageJ üst verilerinde Z, C, T bilgilerini arar. Ayrı dosyalardaki Z numaralarını tahmin olarak işaretler. İlk taramada görüntüleri çözmez. Derinlik etiketleri, verilerin eksiksiz veya net olduğunu kanıtlamaz. Yalnızca kullanıcının gözden geçirdiği isimsiz teknik özet paylaşılabilir. Her iki araç da ana siteden ayrı kalmalı.

“Kesitleri incele” düğmesi, Z ve C bilgisi bulunan uyumlu 8 bit, üç kanallı, tek zaman noktalı ImageJ TIFF dosyalarını yalnızca yerel tarayıcıda açar. Bir kerede tek derinliğe ait kanallar tutulur. Tek kanallar gri tonlarda, birlikte gösterim C1 kırmızı, C2 yeşil, C3 mavi olacak şekilde yapay renklerle gösterilir. Bu renkler özgün boya bilgisi değildir. “Seriyi kontrol et” yalnızca seçilen seride okunamayan veya tamamı sıfır olan sayfaları denetler. Görsel kaliteyi doğrulamaz. Klasör sonuçlarındaki toplu kontrol düğmesi bütün uyumlu serileri kullanıcı isteğiyle dosya dosya tarar. Tekil ve toplu kontrollerin kendi “Kontrol sonucunu kopyala” düğmesi bulunur. Klasör özeti ayrı kalır. Dosya adları ve görüntüler kopyalanmaz. Sonuçlar siteye gönderilmez.

Kökte `node studies/pack.mjs --review` ile `studies/Inceleme.html` üretilir. Bu araçta kullanıcı kendi cihazında uygun ImageJ Z serilerinin üç kanalına ait küçük gri tonlu önizlemeler ile merkezi ayrıntıları oluşturup ZIP olarak indirebilir. ZIP, görüntü verisi içerir. Kendiliğinden gönderilmez. İsimler ve kaynak üst verileri pakete girmez, piksellere gömülmüş etiketler kalabilir. Kullanıcı özel bir inceleme için önizlemeleri sohbetle paylaşsa bile bunları repoya veya siteye eklemeyin.

## Son kontrol ve yayın

- Bu kurtarma sürümünde Astro derlemesi ve tarayıcı testi henüz yapılmadı. Önce `prototype/` içinde `npm ci`, `npm run build` ve `npm run portable` çalıştırın. İki dilde portreleri, çalışma alanında dokunma ve klavye ile büyütmeyi ve Şekil 3’ün iki açılış yolunu sınayın.
- Tekrar denerken ana sayfada taşma, telefonda menü, dil geçişi, yöntemler sayfasından geri dönüş, yayın açma, Şekil 3/2c/5 ve H&E pencerelerini kontrol edin. Doku büyütülmüşken iki görünüm aynı kaydırma konumunda kalmalı. Esc odağı açan düğmeye döndürmeli.
- Çevrimdışı sürümü de sınayın. 3B görüntünün açılması ve kapanması, “Temaslar”, ekrandan çıkan animasyonların durması ve azaltılmış hareket önemli. DOI ve dış kaynak bağlantıları internet gerektirir.
- Prototipte `noindex` açık. Canlıya geçiş ayrı bir karar. Kökteki `public/` üzerine prototipi doğrudan kopyalamayın. Mevcut rotalar, yönlendirmeler, dil seçimi, zorunlu fon atıfları, arama, sosyal paylaşım bilgileri ve indeksleme yayın öncesinde gözden geçirilmeli.

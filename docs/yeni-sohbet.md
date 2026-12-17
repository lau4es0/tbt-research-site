# Yeni sohbet · ilk mesaj

Aşağıdaki metni yeni sohbete gönder. Özel depoyu okuyabilen GitHub hesabını kullan. Elindeyse Laboratuvar_Prosedürleri_2026.docx dosyasını sohbete özel ekle. Bir önceki hesabın ekleri otomatik taşınmayabilir.

> TBT Research Group projesini devral. Benimle Türkçe konuş. Sanat yönetmeni, bilim editörü ve frontend geliştiricisi olarak çalış. Önce GitHub bağlantısından lau4es0/tbt-research-site özel deposunun kurtarma-ekip dalındaki handoff.md, docs/yeni-sohbet.md ve prototype/README.md dosyalarını oku. Güncel kaynak prototype/ içinde. Dalı ve bulut çalışma ortamını ayrı doğrula. Bulut açılmazsa erişebildiğin GitHub dosyalarıyla incelemeyi sürdür. Son iki bağımsız eser ile entegre sayfayı birbirine karıştırma.
>
> İlk işin mevcut prototipi derleyip masaüstü ve mobilde incelemek, ardından yöntemlerimizi sınıflandırmak. Ekli laboratuvar belgesini yalnızca genel yetkinlik düzeyinde ve özel olarak değerlendir. Belge yoksa yayınlardan geçici taslağı çıkar. Yapı tahmini, docking, simülasyon, ilaç tasarımı ve enerji hesaplamalarını dahil et. Doğrulananları ve açık noktaları ayır. Bana alan → soru → model → yöntem → yayın ilişkisini ve bir ziyaretçinin seçtiği çalışmadan araştırma alanlarına nasıl geri döneceğini tek somut örnekle göster. Bilimsel iddiaları ve sanat kararlarını birlikte değerlendir. Mevcut tasarımı koru. İlk değerlendirmede siteyi yeniden yazma, özel verileri repoya koyma, canlıya çıkma.

## Çalışma ortamında uygulanacak komutlar

Bunlar yeni asistan içindir. Önce çalışma dizinine ve varsa yerel değişikliklere bak.

```sh
pwd
git status --short --branch
git branch --show-current
git log -1 --oneline
```

Depo yoksa ve özel GitHub erişimin varsa boş bir çalışma dizininde çalıştır.

```sh
git clone --single-branch --branch kurtarma-ekip https://github.com/lau4es0/tbt-research-site.git
cd tbt-research-site
```

Depo zaten bağlıysa doğru origin olduğunu kontrol et. Mevcut dosyaları ezmeden uzak dalı incele.

```sh
git fetch origin kurtarma-ekip
git log -1 --oneline origin/kurtarma-ekip
git diff --stat HEAD origin/kurtarma-ekip
```

Yerel kopya farklıysa veya kaydedilmemiş değişiklikler varsa yeni ve boş bir hedef dizinde ayrı çalışma ağacı kullanabilirsin. Aşağıdaki komutlar yalnızca bu durumda gerekli.

```sh
git worktree add --detach ../tbt-inceleme origin/kurtarma-ekip
cd ../tbt-inceleme
```

Doğru sürümün depo kökünde belgeleri oku. Node 22 LTS uygun bir başlangıç. Kilit dosyasıyla kur. Bir adım hata verirse devam etmeden sebebini incele.

```sh
cat handoff.md prototype/README.md
cd prototype
node --version
npm --version
npm ci
npm run build
npm run portable
ls -lh portable/TBT.html ../TBT.html
npm run preview -- --host 0.0.0.0 --port 3000
```

## İlk kontrol

- Derleme Astro check ve Astro build içerir. Çıkış kodunu ve TypeScript, Astro, Vite SSR uyarılarını kontrol et. Bu devirde derleme çalıştırılamadı.
- Ana sayfayı, /research/, /methods/ ve /gallery/ yollarını geniş ekran ve telefonda, TR ve EN dillerinde aç. Seçim, geri, klavye, dokunma, hareket azaltma ve WebGL yedeğini sına.
- Bağımsız TBT-Endotel.html ve TBT-Karakalem.html dosyalarını yerelde ayrıca incele. Ana sayfada varmış gibi raporlama.
- portable/TBT.html dosyasını tarayıcıda çevrimdışı aç. Kök TBT.html ile karşılaştırmadan üzerine yazma. Harici yayın bağlantıları internet ister.
- İlk raporda hangi sürümü gördüğünü, neyi gerçekten test ettiğini, varsa engeli, sınıflandırma taslağını ve önerdiğin tek ziyaretçi yolunu paylaş.
- Kod değişikliği yapılacaksa ayrık HEAD'de kalma. Çalışma dalı oluştur, farkları denetle. Kaynak ZIP'ine node_modules, dist, yerel önbellekler ve özel ekler girmesin. Derlenmiş teslim ayrı tutulur.

// Turkish for every string a reader sees, keyed by the English original.
// Paper titles, journal names, people's names, compound and gene names and the
// group's motto stay as they are. Project titles are translated as descriptions,
// not as the official funder wording.

export const TR: Record<string, string> = {
  'A breast cancer spheroid in section with immune cells at the rim.': 'Meme kanseri sferoidinin kesiti ve dış katmana temas eden bağışıklık hücreleri.',
  'Vessel wall with an enlarged endothelial cell and a detail of the cell layer.': 'Damar duvarı ve büyümüş bir endotel hücresinin ayrıntısı.',
  'A graft in cross-section between the jaws of a calliper.': 'Kumpasın çeneleri arasında gösterilen ksenogreft kesiti.',
  // Methods
  Methods: 'Yöntemler',
  'What can we measure?': 'Neyi ölçebiliriz?',
  'Jump to a method': 'Yönteme git',
  'Skip to findings': 'Bulgulara geç',
  'Used in': 'Şurada kullanıldı',
  'Related finding': 'İlgili bulgu',
  'Funded project': 'Desteklenen proje',
  'Illustrative diagrams. No experimental data are shown.': 'Şemalar temsilîdir. Deney verisi gösterilmemektedir.',
  'How many cells are dying, and how can we tell?': 'Kaç hücrenin ölmekte olduğunu nasıl anlarız?',
  'A dying cell can expose a lipid that usually faces inward. A fluorescent marker makes that change visible.':
    'Hücre ölürken normalde zarın iç yüzünde bulunan bir lipit dış yüzeye çıkabilir. Floresan bir işaretleyici bu değişimi görünür kılar.',
  'Cells pass through a laser beam one by one. A second signal tells us whether the membrane still keeps a dye out.':
    'Hücreler lazer ışınından tek tek geçer. İkinci bir sinyal, zarın boyanın hücreye girişini hâlâ engelleyip engellemediğini gösterir.',
  'Each dot represents one cell. Counting the dots with each combination of signals helps us distinguish early signs of cell death from membrane damage.':
    'Her nokta bir hücreyi temsil eder. Noktaları verdikleri sinyallere göre gruplandırıp sayarak hücre ölümünün erken belirtilerini zar hasarından ayırt edebiliriz.',
  'Intact cell': 'Sağlam hücre',
  'Exposed lipid': 'Dış yüzeydeki lipit',
  'Membrane damage': 'Zar hasarı',
  'Western blot': 'Western blot',
  'Is there more of this protein in the cell?': 'Hücrede ilgilendiğimiz proteinin miktarı arttı mı?',
  'Each lane holds proteins from a different sample. Smaller proteins generally travel farther through the gel.':
    'Her kuyucuğa farklı bir örneğin proteinleri yüklenir. Küçük proteinler genellikle jelde daha uzağa ilerler.',
  'The pattern transfers to a membrane. An antibody picks out the protein we want to follow among dozens of bands.':
    'Bantlar aynı düzenle bir membrana aktarılır. Antikor, onlarca bant arasından izlemek istediğimiz proteini seçer.',
  'A darker band can also mean more sample went into that lane. We compare the target signal with a reference before drawing a conclusion.':
    'Bir bant, o kuyucuğa daha fazla örnek yüklendiği için de koyu görünebilir. Bu yüzden önce hedef proteinin sinyalini bir referansla karşılaştırırız.',
  'Sample proteins': 'Örnekteki proteinler',
  'Target protein': 'Hedef protein',
  Reference: 'Referans',
  '3D tumour spheroids': '3B tümör sferoidleri',
  'Does a compound reach the cells at the centre of a tumour model?': 'Bileşik, tümör modelinin merkezindeki hücrelere ulaşıyor mu?',
  'In a flat layer, every cell faces the surrounding liquid. In a spheroid, the outer cells stand between the liquid and the centre.':
    'Tek katmanlı kültürde her hücre sıvıyla temas eder. Sferoidde ise sıvıyla merkez arasında başka hücreler vardır.',
  'A cross-section lets us trace a fluorescent signal from the outermost cells towards the core.':
    'Bir kesit üzerinden floresan sinyalini en dıştaki hücrelerden merkeze doğru izleyebiliriz.',
  'A bright rim and a dim centre suggest uneven penetration. The signal tells us where the label went. Cell survival is a separate question.':
    'Dış katmanın parlak, merkezin soluk olması dağılımın eşit olmadığını düşündürür. Sinyal, işaretleyicinin nereye ulaştığını gösterir. Hücrelerin canlı kalıp kalmadığını ayrıca ölçmek gerekir.',
  'Outer cells': 'Dıştaki hücreler',
  'Inner cells': 'İçteki hücreler',
  'Fluorescent label': 'Floresan işaretleyici',
  'Molecular docking': 'Moleküler kenetlenme',
  'Where could a small molecule fit on a protein?': 'Küçük bir molekül proteinin neresine yerleşebilir?',
  'A fold in the protein forms a pocket. Its shape limits the space a molecule can occupy.':
    'Protein katlandığında yüzeyinde bir cep oluşur. Cebin şekli, molekülün yerleşebileceği alanı sınırlar.',
  'Turning the same molecule changes which atoms face the pocket wall. Some positions would put two atoms in the same space.':
    'Molekülü döndürünce cebin duvarına bakan atomlar değişir. Bazı konumlarda iki atom üst üste gelir.',
  'We compare the contacts in the remaining poses. Even the best fit is a prediction. Binding still needs an experimental test.':
    'Geriye kalan konumlarda atomların temaslarını karşılaştırırız. En iyi uyum bile bir tahmindir. Bağlanmayı deneyle sınamak gerekir.',
  'Protein pocket': 'Protein cebi',
  'Small molecule': 'Küçük molekül',
  'Possible contact': 'Olası temas',

  // Nav and chrome
  Findings: 'Bulgular',
  Funding: 'Destekler',
  Leader: 'Yürütücü',
  People: 'Ekip',
  Publications: 'Yayınlar',
  News: 'Haberler',
  Contact: 'İletişim',
  Search: 'Ara',
  Menu: 'Menü',
  'Skip to content': 'İçeriğe geç',
  'Back to top': 'Başa dön',
  'Search papers, targets, grants and people': 'Yayın, hedef, proje ve kişi ara',
  'Search papers, DOIs, targets, grants, people': 'Yayın, DOI, hedef, proje, kişi ara',
  Primary: 'Ana menü',
  'Site menu': 'Site menüsü',
  Language: 'Dil',

  'KEAP1 β-propeller': 'KEAP1 β-pervanesi',
  'NRF2 DLGex motif': 'NRF2 DLGex motifi',
  'Carbon atom': 'Karbon atomu',
  'Nitrogen atom': 'Azot atomu',
  'Sulfur atom': 'Kükürt atomu',
  'Oxygen atom': 'Oksijen atomu',
  'Hydrogen atom': 'Hidrojen atomu',
  'Atom': 'Atom',
  'Covalent bond': 'Kovalent bağ',
  'NRF2 peptide': 'NRF2 peptidi',
  'KEAP1 Kelch domain': 'KEAP1 Kelch alanı',
  'Plasma membrane': 'Hücre zarı',
  'Nucleus': 'Çekirdek',
  'Nucleolus': 'Çekirdekçik',
  'Mitochondrion': 'Mitokondri',
  'Lipid droplet': 'Lipit damlacığı',
  'Reactive oxygen species': 'Reaktif oksijen türleri',
  'Endoplasmic reticulum': 'Endoplazmik retikulum',
  'Immune cell': 'Bağışıklık hücresi',
  'KEAP1–NRF2 complex': 'KEAP1–NRF2 kompleksi',
  'One cell': 'Tek hücre',
  'Tumour spheroid': 'Tümör sferoidi',

  // Hero
  'The 3D view needs WebGL. Open the KEAP1–NRF2 structure on': '3B görünüm için WebGL gerekir. KEAP1–NRF2 yapısını burada açabilirsiniz',
  'Department of Molecular Biology and Genetics': 'Moleküler Biyoloji ve Genetik Bölümü',
  'Çanakkale Onsekiz Mart University': 'Çanakkale Onsekiz Mart Üniversitesi',
  'Department of Molecular Biology and Genetics, Çanakkale Onsekiz Mart University':
    'Çanakkale Onsekiz Mart Üniversitesi, Moleküler Biyoloji ve Genetik Bölümü',
  'Small molecules, natural products & 3D cell models against cancer and chronic inflammation.':
    'Kansere ve kronik enflamasyona karşı küçük moleküller, doğal ürünler ve 3B hücre modelleri.',
  'We study how natural product-derived and synthetic compounds act on chronic disease, combining in vitro and in vivo assays with multi-omic tools, in silico modelling and ADMET.':
    'Doğal ürün kökenli ve sentetik bileşiklerin kronik hastalıklar üzerinde nasıl etki ettiğini, in vitro ve in vivo deneyleri çoklu omik araçlar, in siliko modelleme ve ADMET ile birlikte yürüterek inceliyoruz.',
  'See how we work': 'Nasıl çalışıyoruz',
  'Inspect 3D (Mol*)': '3B incele (Mol*)',
  'Mouse Keap1 Kelch domain with the Nrf2 DLGex peptide. Drag to turn.':
    'Fare Keap1 Kelch alanı ve Nrf2 DLGex peptidi. Döndürmek için sürükleyin.',

  // About
  'What we do': 'Ne yapıyoruz',
  'We work to understand chronic diseases and to find new ways to treat them, starting from the anticancer potential of lead compounds.':
    'Öncü bileşiklerin antikanser potansiyelinden yola çıkarak kronik hastalıkları anlamaya ve onlara yeni tedavi yolları bulmaya çalışıyoruz.',
  'In vitro & in vivo models': 'In vitro ve in vivo modeller',
  'Our studies combine in vitro and in vivo work, with a particular interest in prostate cancer, including its castration-resistant forms.':
    'Çalışmalarımız in vitro ve in vivo yaklaşımları bir arada yürütüyor; özellikle prostat kanseri ve onun kastrasyona dirençli formlarıyla ilgileniyoruz.',
  'Multi-omic & in silico ADMET': 'Çoklu omik ve in siliko ADMET',
  'We look for new molecular mechanisms and therapeutic targets with multi-omic tools, in silico modelling and ADMET analysis.':
    'Yeni moleküler mekanizmaları ve terapötik hedefleri çoklu omik araçlar, in siliko modelleme ve ADMET analiziyle arıyoruz.',
  'International research network': 'Uluslararası araştırma ağı',
  'The group is interdisciplinary, with a strong network of partnerships with international research institutions.':
    'Grup disiplinler arası çalışıyor ve uluslararası araştırma kurumlarıyla güçlü bir iş birliği ağı yürütüyor.',

  // Research areas
  'Anticancer lead compounds': 'Antikanser öncü bileşikler',
  'Compounds with anticancer potential, with particular attention to prostate cancer and its castration-resistant forms. Recent work extends to breast cancer and malignant mesothelioma models.':
    'Antikanser potansiyeli olan bileşikler; özellikle prostat kanseri ve onun kastrasyona dirençli formları. Son çalışmalar meme kanseri ve malign mezotelyoma modellerine de uzanıyor.',
  'SelB-1, a dual topoisomerase I/II inhibitor (2024)': 'SelB-1, ikili topoizomeraz I/II inhibitörü (2024)',
  'Chronic inflammation': 'Kronik enflamasyon',
  'How natural product-derived and synthetic small molecules act on chronic inflammatory conditions: NLRP3 inflammasome activation in microglia, nitrosative stress and NRF2-driven antioxidant responses.':
    'Doğal ürün kökenli ve sentetik küçük moleküllerin kronik enflamatuvar durumlardaki etkisi: mikroglialarda NLRP3 inflamazom aktivasyonu, nitrozatif stres ve NRF2 yönetimindeki antioksidan yanıtlar.',
  'Strigolactones, NLRP3 and the Mox phenotype (2024)': 'Strigolaktonlar, NLRP3 ve Mox fenotipi (2024)',
  'Natural & fermented products': 'Doğal ve fermente ürünler',
  'Bioactivity and toxicity of natural and synthetic compounds, with a focus on fermented foods and ingredients, from fermented spirulina to protein-rich fungal biomass grown on food waste.':
    'Doğal ve sentetik bileşiklerin biyoaktivitesi ve toksisitesi; fermente spirulinadan gıda atığı üzerinde üretilen protein açısından zengin fungal biyokütleye kadar fermente gıdalar ve bileşenler ağırlıkta.',
  'Spirulina-based fermented products (2025)': 'Spirulina temelli fermente ürünler (2025)',
  'Spheroid models & biocompatibility': 'Sferoid modeller ve biyouyumluluk',
  'New spheroid models, small molecule biocompatibility studies, and biocompatibility assessment of biomaterials and nanoparticles.':
    'Yeni sferoid modeller, küçük moleküllerin biyouyumluluk çalışmaları ve biyomalzemelerle nanopartiküllerin biyouyumluluk değerlendirmesi.',
  'Computational discovery': 'Hesaplamalı keşif',
  'Multi-omic tools, in silico modelling and ADMET for rational lead discovery, with protein–protein interactions such as KEAP1–NRF2 and PIN1–NRF2 as drug targets.':
    'Akılcı öncü keşfi için çoklu omik araçlar, in siliko modelleme ve ADMET; ilaç hedefi olarak KEAP1–NRF2 ve PIN1–NRF2 gibi protein–protein etkileşimleri.',
  'PIN1–NRF2 interactions, computational and biophysical (2025)': 'PIN1–NRF2 etkileşimleri, hesaplamalı ve biyofiziksel (2025)',

  // Platform
  'Discovery Engine': 'Keşif motoru',
  'From the size of a molecule to the size of a spheroid: computation proposes, the bench tests, and every result feeds the next round.':
    'Bir molekülün boyutundan bir sferoidin boyutuna: hesaplama önerir, tezgâh sınar, her sonuç bir sonraki turu besler.',
  Scale: 'Ölçek',
  'Research track': 'Araştırma hattı',
  'Small molecules': 'Küçük moleküller',
  'Natural product-derived and synthetic small molecules': 'Doğal ürün kökenli ve sentetik küçük moleküller',
  'ADMET prediction': 'ADMET tahmini',
  'Protein–protein interactions': 'Protein–protein etkileşimleri',
  'KEAP1–NRF2 and PIN1–NRF2 interfaces': 'KEAP1–NRF2 ve PIN1–NRF2 arayüzleri',
  'Molecular docking and molecular dynamics': 'Moleküler doking ve moleküler dinamik',
  'Cell states': 'Hücre durumları',
  'Ferroptosis: GPX4/GSH and lipid ROS': 'Ferroptoz: GPX4/GSH ve lipid ROS',
  'Microglial NLRP3 activation': 'Mikroglial NLRP3 aktivasyonu',
  'Endothelial senescence': 'Endotel yaşlanması',
  'Tissue models': 'Doku modelleri',
  'TNBC and CRPC 3D spheroids': 'TNBC ve CRPC 3B sferoidleri',
  'T-cell and anti-PD-1 bioassays': 'T hücresi ve anti-PD-1 biyodeneyleri',
  'Xenograft and fermentation models': 'Ksenogreft ve fermantasyon modelleri',
  'PPI & target mapping': 'PPE ve hedef haritalama',
  'PPI & target': 'PPE ve hedef',
  mapping: 'haritalama',
  'Docking & MD': 'Doking ve MD',
  Docking: 'Doking',
  '& MD': 've MD',
  'ADMET & repositioning': 'ADMET ve repozisyon',
  'ADMET &': 'ADMET ve',
  repositioning: 'repozisyon',
  Transcriptomics: 'Transkriptomik',
  '2D/3D spheroids & co-culture': '2B/3B sferoid ve ko-kültür',
  '2D/3D spheroids': '2B/3B sferoid',
  '& co-culture': 've ko-kültür',
  'Ferroptosis & NLRP3 assays': 'Ferroptoz ve NLRP3 deneyleri',
  'Ferroptosis &': 'Ferroptoz ve',
  'NLRP3 assays': 'NLRP3 deneyleri',
  'Flow cytometry & biophysics': 'Akış sitometrisi ve biyofizik',
  'Flow cytometry': 'Akış sitometrisi',
  '& biophysics': 've biyofizik',
  'Preclinical & fermentation': 'Preklinik ve fermantasyon',
  'Preclinical &': 'Preklinik ve',
  fermentation: 'fermantasyon',
  'In silico': 'In siliko',
  'Wet lab': 'Islak laboratuvar',
  'Cancer & ferroptosis': 'Kanser ve ferroptoz',
  'Lead compounds against prostate cancer and its castration-resistant forms, including ferroptosis-inducing leads and dual PARP-1/PDE4D2 inhibitors.':
    'Prostat kanserine ve onun kastrasyona dirençli formlarına karşı öncü bileşikler; ferroptozu tetikleyen öncüler ve ikili PARP-1/PDE4D2 inhibitörleri dahil.',
  'Immuno-oncology & 3D spheroids': 'İmmüno-onkoloji ve 3B sferoidler',
  'PIN1 inhibition with anti-PD-1 in 3D triple-negative breast cancer spheroids, and PIN1 in T-cell activation and exhaustion.':
    '3B üçlü negatif meme kanseri sferoidlerinde anti-PD-1 ile birlikte PIN1 inhibisyonu ve T hücresi aktivasyonu ile tükenmesinde PIN1.',
  'Neuroinflammation & NLRP3': 'Nöroenflamasyon ve NLRP3',
  'Microglial NLRP3 inflammasome activation, nitrosative stress and NRF2 responses, with KEAP1–NRF2 modulation by drug repositioning in multiple sclerosis.':
    'Mikroglial NLRP3 inflamazom aktivasyonu, nitrozatif stres ve NRF2 yanıtları; multipl sklerozda ilaç repozisyonuyla KEAP1–NRF2 modülasyonu.',
  'Vascular aging & PPI': 'Damar yaşlanması ve PPE',
  'PIN1 and the NRF2/KEAP1 axis in endothelial senescence, and protein–protein interactions as drug targets.':
    'Endotel yaşlanmasında PIN1 ve NRF2/KEAP1 ekseni; ilaç hedefi olarak protein–protein etkileşimleri.',
  'MD trajectory RMSD': 'MD yörüngesi RMSD',
  'Simulation time': 'Simülasyon süresi',
  'Dose–response, IC₅₀': 'Doz–yanıt, IC₅₀',
  'log [compound]': 'log [bileşik]',
  Response: 'Yanıt',
  'Lipid ROS histogram': 'Lipid ROS histogramı',
  'Probe intensity': 'Prob şiddeti',
  Events: 'Olay sayısı',
  'Spheroid penetration profile': 'Sferoide geçiş profili',
  'Distance from rim': 'Dış kenardan uzaklık',
  Signal: 'Sinyal',
  'Drag to turn. Point at a part to name it.': 'Döndürmek için sürükleyin. Bir parçayı adını görmek için işaretleyin.',
  'Keep scrolling to zoom out.': 'Uzaklaşmak için kaydırmayı sürdürün.',
  'SCHEMATIC TELEMETRY': 'ŞEMATİK TELEMETRİ',
  'Schematic telemetry': 'Şematik telemetri',
  'Curve shapes only. No measured values are shown.': 'Yalnızca eğri biçimleri. Ölçülmüş değer gösterilmiyor.',
  'Funded work on this track': 'Bu hattaki destekli çalışmalar',
  'Papers on this track': 'Bu hattaki yayınlar',
  'None listed yet.': 'Henüz yok.',
  'A small molecule shown atom by atom. Curcumin, a natural product, stands in as an illustration of scale.':
    'Atom atom gösterilen bir küçük molekül. Ölçeği anlatmak için doğal bir ürün olan kurkumin örnek alındı.',
  'KEAP1 Kelch domain bound to an NRF2 peptide, built from PDB 3WN7. The molecule now sits at the binding pocket.':
    'PDB 3WN7’den kurulan, NRF2 peptidine bağlı KEAP1 Kelch alanı. Molekül artık bağlanma cebinde.',
  'One cell with its membrane drawn see-through. The protein is the small speck in the cytoplasm. Illustrative.':
    'Zarı saydam çizilmiş tek bir hücre. Protein, sitoplazmadaki küçük noktadır. Temsilîdir.',
  'A tumour spheroid with a wedge cut away to show its layers. The cell sits on the cut face, in the outer rim. Illustrative.':
    'Katmanlarını göstermek için bir dilimi çıkarılmış tümör sferoidi. Hücre, kesit yüzünde, dış katmanda duruyor. Temsilîdir.',
  'Proliferating rim': 'Çoğalan dış katman',
  'Quiescent layer': 'Sessiz katman',
  'Necrotic core': 'Nekrotik çekirdek',
  'Immune cells': 'Bağışıklık hücreleri',

  // Model systems strip
  'Drag the circle or choose a detail to magnify it.': 'Büyütmek için çemberi sürükleyin veya bir ayrıntı seçin.',
  'Choose a detail': 'Ayrıntı seçin',
  'Magnification': 'Büyütme oranı',
  'Zoom in': 'Yakınlaştır',
  'Zoom out': 'Uzaklaştır',
  'Replay': 'Tekrar oynat',
  'Outer layer': 'Dış katman',
  'Core': 'Çekirdek',
  'Inner layer': 'İç katman',
  'Centre': 'Merkez',
  'Cell contact': 'Hücre teması',
  'T cell': 'T hücresi',
  'Tumour cell': 'Tümör hücresi',
  'Cell body': 'Hücre gövdesi',
  'Branch point': 'Dallanma noktası',
  'Fine processes': 'İnce uzantılar',
  'Enlarged cell': 'Büyümüş hücre',
  'Vessel wall': 'Damar duvarı',
  'Flow': 'Akış',
  'Graft edge': 'Greft kenarı',
  'Graft centre': 'Greft merkezi',
  'Calliper': 'Kumpas',
  // Finding diagrams
  'Play animation': 'Animasyonu oynat',
  'Pause animation': 'Animasyonu duraklat',
  'Resume animation': 'Animasyonu sürdür',
  'Next step': 'Sonraki adım',
  'Binding': 'Bağlanma',
  'The NRF2 peptide binds to the WW domain of PIN1.': 'NRF2 peptidi, PIN1’in WW alanına bağlanır.',
  'KPT-6566': 'KPT-6566',
  'KPT-6566 modifies PIN1 covalently.': 'KPT-6566, PIN1’e kovalent bağla bağlanır.',
  'Release': 'Ayrılma',
  'The interaction between PIN1 and the NRF2 peptide breaks.': 'PIN1 ile NRF2 peptidi arasındaki etkileşim bozulur.',
  'Two enzymes are involved, topoisomerase I and topoisomerase II.': 'Araştırmacılar topoizomeraz I ve II’yi inceledi.',
  'SelB-1': 'SelB-1',
  'SelB-1 inhibits both enzymes.': 'SelB-1 her iki enzimi de inhibe eder.',
  'Lipid peroxidation rises and glutathione falls, without apoptosis.': 'Lipit peroksidasyonu artar, glutatyon azalır. Apoptoz görülmez.',
  'NLRP3': 'NLRP3',
  'Microglia release IL-1β when NLRP3 is active.': 'NLRP3 etkinleştiğinde mikroglia hücreleri IL-1β salgılar.',
  'Analogue': 'Analog',
  'The researchers compared several strigolactone analogues.': 'Araştırmacılar farklı strigolakton analoglarını karşılaştırdı.',
  'Less IL-1β': 'Daha az IL-1β',
  'Every analogue tested reduced IL-1β release.': 'Denenen tüm analoglar IL-1β salımını azalttı.',
  'ADT-OH': 'ADT-OH',
  'The dashed curve represents the reference compound, ADT-OH.': 'Kesikli eğri, referans bileşik ADT-OH’yi gösterir.',
  'New series': 'Yeni seri',
  'The new compounds release hydrogen sulfide slowly.': 'Yeni bileşikler yavaşça hidrojen sülfür salar.',
  'Compare': 'Karşılaştır',
  'The series releases more hydrogen sulfide than ADT-OH.': 'Yeni seri, ADT-OH’den daha fazla hidrojen sülfür salar.',
  'An index of 1 means equal activity against both enzymes.': 'İndeksin 1 olması, iki enzim üzerindeki etkinliğin eşit olduğunu gösterir.',
  'Log scale': 'Log ölçek',
  'Each major tick marks a tenfold increase in selectivity.': 'Her ana çizgi, seçiciliğin on katına çıktığını gösterir.',
  'COX-2': 'COX-2',
  'The highest COX-2 selectivity index was 2611.': 'En yüksek COX-2 seçicilik indeksi 2611 olarak ölçüldü.',
  'Cell cycle': 'Döngü',
  'Cells normally move from G1 into S phase to copy their DNA.': 'Hücreler normalde DNA’yı kopyalamak için G1’den S evresine geçer.',
  'G1 arrest': 'G1’de durma',
  'The tumour cells stop in G1, before DNA replication.': 'Tümör hücreleri DNA eşlenmesinden önce G1 evresinde durur.',
  'Apoptosis': 'Apoptoz',
  'Bax and caspase-3 rise while Bcl-2 falls.': 'Bax ve kaspaz-3 artarken Bcl-2 azalır.',
  'Willow': 'Söğüt',
  'The review begins with the willow leaf, a source of salicylates.': 'Derleme, salisilat kaynağı olan söğüt yaprağıyla başlıyor.',
  'Salicylates': 'Salisilatlar',
  'Salicylates are among the earliest anti-inflammatory drugs.': 'Salisilatlar, iltihap giderici ilk ilaçlar arasındadır.',
  'Later drugs selectively target COX-2.': 'Daha sonra geliştirilen ilaçlar COX-2’yi seçici olarak hedefler.',
  'Dual action': 'İkili etki',
  'The review considers dual-acting molecules as cancer leads.': 'Derleme, ikili etkili molekülleri kanser tedavisi açısından ele alıyor.',
  'Section through a prostate tumour spheroid showing its outer and inner cell layers.': 'Prostat tümörü sferoidinin dış ve iç hücre katmanlarını gösteren kesit.',
  'A T cell with fine surface projections in contact with a larger tumour cell.': 'Yüzeyinde ince çıkıntılar olan bir T hücresi, daha büyük bir tümör hücresiyle temas ediyor.',
  'A microglial cell with branching processes extending from the cell body.': 'Gövdesinden çıkan dallanmış uzantılarıyla bir mikroglia hücresi.',

  'Model systems': 'Model sistemleri',
  'Each model is there to answer one question.': 'Her model tek bir soruyu yanıtlamak için var.',
  'Illustrations, not to scale.': 'Görseller temsilîdir. Ölçekler farklıdır.',
  'T cells': 'T hücreleri',
  Microglia: 'Mikroglia',
  'Endothelial cells': 'Endotel hücreleri',
  'Xenograft models': 'Ksenogreft modelleri',
  'Triple-negative breast cancer spheroids': 'Üçlü negatif meme kanseri sferoidleri',
  'Does PIN1 inhibition strengthen anti-PD-1 treatment in 3D tumours?':
    'PIN1 inhibisyonu, 3B tümörlerde anti-PD-1 tedavisini güçlendiriyor mu?',
  'Castration-resistant prostate cancer spheroids': 'Kastrasyona dirençli prostat kanseri sferoidleri',
  'Do new leads, including dual PARP-1/PDE4D2 inhibitors, stop resistant prostate cancer?':
    'İkili PARP-1/PDE4D2 inhibitörleri dahil yeni öncüler, dirençli prostat kanserini durduruyor mu?',
  'How does PIN1 shape T-cell activation and exhaustion?':
    'PIN1, T hücresinin aktivasyonunu ve tükenmesini nasıl biçimlendiriyor?',
  'Can small molecules calm NLRP3 inflammasome activation and nitrosative stress?':
    'Küçük moleküller NLRP3 inflamazom aktivasyonunu ve nitrozatif stresi yatıştırabilir mi?',
  'How do PIN1 and the NRF2/KEAP1 axis drive endothelial senescence?':
    'PIN1 ve NRF2/KEAP1 ekseni endotel yaşlanmasını nasıl sürüklüyor?',
  'Do the effects seen in cells hold up in a living organism?':
    'Hücrede görülen etkiler canlı bir organizmada da geçerli mi?',

  // Findings
  'Key findings': 'Öne çıkan bulgular',
  'What the work has shown so far': 'Çalışmalar şimdiye dek ne gösterdi',
  'One result from each line of work, as the paper reports it. Figures are the published ones; the diagrams show the shape of the result, not measured data.':
    'Her çalışma hattından bir sonuç, yayında bildirildiği gibi. Sayılar yayınlanmış değerler; diyagramlar sonucun biçimini gösteriyor, ölçülmüş veriyi değil.',
  'Records and abstracts via PubMed. Each card links the paper itself.':
    'Kayıtlar ve özetler PubMed üzerinden. Her kart yayının kendisine bağlanıyor.',
  'KPT-6566 disrupts the interaction between PIN1 and NRF2': 'KPT-6566, PIN1 ile NRF2 arasındaki etkileşimi bozuyor',
  'Alongside KEAP1, PIN1 also interacts with NRF2. A phosphorylated NRF2 peptide binds to the WW domain of PIN1. Of the inhibitors tested, KPT-6566 disrupted this interaction most strongly by modifying PIN1 covalently.':
    'NRF2, KEAP1’in yanı sıra PIN1 ile de etkileşiyor. NRF2’nin fosforillenmiş bir peptidi PIN1’in WW alanına bağlanıyor. Denenen inhibitörler arasında bu etkileşimi en güçlü biçimde bozan KPT-6566, PIN1’e kovalent olarak bağlandı.',
  'KPT-6566 against the PIN1–NRF2 interaction': 'PIN1–NRF2 etkileşimine karşı KPT-6566',
  'SelB-1 inhibits both topoisomerases without triggering apoptosis': 'SelB-1 iki topoizomerazı da baskılıyor, apoptozu tetiklemiyor',
  'SelB-1 held back the growth and migration of prostate cancer cells while leaving healthy cells largely alone, and inhibited topoisomerase I and II both. It set off no apoptosis: autophagic genes and lipid peroxidation rose while glutathione fell, which points to a ferroptosis-like death.':
    'SelB-1, prostat kanseri hücrelerinin çoğalmasını ve göçünü yavaşlattı. Sağlıklı hücreler ise büyük ölçüde etkilenmedi. Otofajiyle ilişkili genlerin ifadesi ve lipit peroksidasyonu arttı, glutatyon düzeyi düştü. Bu değişimler ferroptoza benzer bir hücre ölümüne işaret ediyor.',
  'Strigolactone analogues reduce IL-1β release in microglia': 'Strigolakton analogları mikrogliada IL-1β salımını azaltıyor',
  'Every strigolactone analogue tested cut NLRP3-driven IL-1β release from mouse microglia, and two were already effective at low micromolar doses. One analogue stood apart in turning up the NRF2-driven enzymes instead.':
    'Denenen tüm strigolakton analogları fare mikroglia hücrelerinde NLRP3 kaynaklı IL-1β salımını azalttı. İkisi düşük mikromolar derişimlerde bile etkiliydi. Bir analog ayrıca NRF2’nin düzenlediği enzimlerin düzeyini artırdı.',
  'lowest IC₅₀ for iNOS-linked nitric oxide release': 'iNOS bağlantılı nitrik oksit salımı için en düşük IC₅₀',
  'Hydrogen sulfide, released slowly': 'Hidrojen sülfür yavaş salınıyor',
  'A series of dithiolethiones gave off more hydrogen sulfide than the ADT-OH standard, and gave it off slowly. The methionine derivative was the most potent of the set on MCF-7 breast cancer cells and, at twice that dose, kept colonies from forming.':
    'İncelenen ditiyoletiyonlar, ADT-OH standardına göre daha fazla hidrojen sülfür saldı. Salım zamana yayıldı. MCF-7 meme kanseri hücreleri üzerinde en etkili bileşik metiyonin türeviydi. IC₅₀ değerinin iki katında koloni sayısı %81,8 azaldı.',
  'IC₅₀ on MCF-7 cells': 'MCF-7 hücrelerinde IC₅₀',
  'fewer colonies at twice the IC₅₀': 'IC₅₀’nin iki katında daha az koloni',
  'COX-2 selectivity from a sulforaphane scaffold': 'Sulforafan yapısını temel alan bileşiklerde COX-2 seçiciliği',
  'Isothiocyanates designed after sulforaphane picked out COX-2 over COX-1 by three orders of magnitude, released hydrogen sulfide as slowly as sulforaphane itself, and were not cytotoxic to macrophages at low doses.':
    'Sulforafandan esinlenerek tasarlanan izotiyosiyanatlar, COX-2 üzerinde COX-1’e kıyasla binlerce kat daha etkiliydi. Hidrojen sülfürü sulforafan kadar yavaş saldılar. Düşük derişimlerde makrofajlarda toksik etki görülmedi.',
  'COX-2 selectivity index of the best compound': 'En iyi bileşiğin COX-2 seçicilik indeksi',
  'Brain tumour cells stopped before they divide': 'Beyin tümörü hücreleri bölünmeden önce duruyor',
  'Two strigolactone analogues held back human brain tumour cell growth at low concentrations, arrested the cells in G1 and brought on apoptosis, with Bax and caspase-3 up and Bcl-2 down.':
    'İki strigolakton analoğu, düşük derişimlerde insan beyin tümörü hücrelerinin büyümesini yavaşlattı. Hücreler G1 evresinde durdu ve apoptoz başladı. Bax ve kaspaz-3 düzeyleri artarken Bcl-2 azaldı.',
  'What can two centuries of anti-inflammatory drugs teach oncology?': 'İltihap giderici ilaçların iki yüzyıllık geçmişi onkolojiye ne öğretebilir?',
  'From salicylate-bearing willow leaves to the rise and fall of highly selective COX-2 inhibitors and today’s dual-acting molecules, this review traces the line and asks what it offers oncology, with inflammation as the mechanism chronic diseases share.':
    'Derleme, söğüt yapraklarındaki salisilatlardan seçici COX-2 inhibitörlerine ve günümüzün ikili etkili moleküllerine uzanıyor. Yazarlar, kronik hastalıklarda ortak rol oynayan enflamasyon üzerinden bu ilaçların kanser tedavisindeki potansiyelini tartışıyor.',

  Time: 'Zaman',
  'Play a diagram or select a step. The drawings are schematic. The numbers come from the published studies.': 'Şemayı oynatın veya bir adım seçin. Çizimler temsilîdir. Sayısal değerler yayımlanmış çalışmalardan alınmıştır.',
  // Finding diagram keys
  'PIN1 WW domain': 'PIN1 WW alanı',
  'NRF2 phospho-peptide': 'NRF2 fosfo-peptidi',
  'topoisomerases I and II inhibited': 'topoizomeraz I ve II inhibisyonu',
  'no apoptosis': 'apoptoz yok',
  'autophagic genes': 'otofajik genler',
  'lipid peroxides': 'lipid peroksitleri',
  glutathione: 'glutatyon',
  'NLRP3 inflammasome': 'NLRP3 inflamazomu',
  'IL-1β released': 'salınan IL-1β',
  'strigolactone analogue': 'strigolakton analoğu',
  'this series': 'bu seri',
  'ADT-OH standard': 'ADT-OH standardı',
  'COX-2 over COX-1, selectivity index': 'COX-1 yerine COX-2, seçicilik indeksi',
  'arrest before S phase': 'S fazından önce durdurma',
  'Bax, caspase-3': 'Bax, kaspaz-3',
  'selectivity, rising and falling': 'seçicilik, yükseliş ve düşüş',
  'willow leaf': 'söğüt yaprağı',
  salicylates: 'salisilatlar',
  'COX-2 only': 'yalnızca COX-2',
  'dual-acting': 'çift etkili',
  // Funding
  'Funded research': 'Destekli araştırmalar',
  "The group's research is supported by TÜBİTAK and TÜSEB, the Health Institutes of Türkiye, and the group takes part in COST Action CA20121 (BenBedPhar).":
    'Grubun araştırmaları TÜBİTAK ve Türkiye Sağlık Enstitüleri Başkanlığı (TÜSEB) tarafından destekleniyor; grup COST Action CA20121 (BenBedPhar) kapsamında da yer alıyor.',
  All: 'Tümü',
  'COST & BAP': 'COST ve BAP',
  'BAP Rapid Support': 'BAP Hızlı Destek',
  'Student mentorship': 'Öğrenci danışmanlığı',
  Programme: 'Program',
  Project: 'Proje',
  Targets: 'Hedefler',
  Status: 'Durum',
  Active: 'Yürüyor',
  Concluded: 'Tamamlandı',
  Funded: 'Destekli',
  'Filter by funder': 'Destekleyene göre süz',
  'Filter by theme': 'Konuya göre süz',
  'Filter by role': 'Göreve göre süz',
  'Non-covalent modulation of the KEAP1–NRF2 protein–protein interaction through drug repositioning: a new molecular strategy in multiple sclerosis pathogenesis':
    'İlaç repozisyonuyla KEAP1–NRF2 protein–protein etkileşiminin kovalent olmayan modülasyonu: multipl skleroz patogenezinde yeni bir moleküler strateji',
  'PIN1 in endothelial senescence and the NRF2/KEAP1 axis, within COST Action CA20121 BenBedPhar':
    'COST Action CA20121 BenBedPhar kapsamında endotel yaşlanmasında PIN1 ve NRF2/KEAP1 ekseni',
  'COST Action CA20121, BenBedPhar: bench to bedside transition for pharmacological regulation of NRF2 in noncommunicable diseases':
    'COST Action CA20121, BenBedPhar: bulaşıcı olmayan hastalıklarda NRF2’nin farmakolojik düzenlenmesinin tezgâhtan hasta başına taşınması',
  'PIN1 inhibitors combined with anti-PD-1 in 3D triple-negative breast cancer spheroids':
    '3B üçlü negatif meme kanseri sferoidlerinde anti-PD-1 ile birlikte PIN1 inhibitörleri',
  'β-catenin-mediated modulation of microglial NLRP3 by novel fluorene compounds':
    'Yeni floren bileşikleriyle mikroglial NLRP3’ün β-katenin aracılı modülasyonu',
  'Dual PARP-1/PDE4D2 inhibitors for castration-resistant prostate cancer':
    'Kastrasyona dirençli prostat kanseri için ikili PARP-1/PDE4D2 inhibitörleri',
  'PIN1 in T-cell activation and exhaustion': 'T hücresi aktivasyonunda ve tükenmesinde PIN1',
  'Triarylbenzophenone derivatives as ferroptosis-inducing leads in prostate cancer':
    'Prostat kanserinde ferroptozu tetikleyen öncüler olarak triarilbenzofenon türevleri',
  'Chemical profiling and SEM micromorphology of Quercus infectoria galls':
    'Quercus infectoria mazılarının kimyasal profili ve SEM mikromorfolojisi',
  'Student projects under TÜBİTAK 2209-B, TÜSEB A1 (42672) and BAP':
    'TÜBİTAK 2209-B, TÜSEB A1 (42672) ve BAP kapsamındaki öğrenci projeleri',

  // Leader
  'Research leader': 'Araştırma yürütücüsü',
  'Professor of Biochemistry, Department of Molecular Biology and Genetics, Çanakkale Onsekiz Mart University':
    'Biyokimya profesörü, Moleküler Biyoloji ve Genetik Bölümü, Çanakkale Onsekiz Mart Üniversitesi',
  'Prof. Tümer established her team at ÇOMÜ to investigate how natural product-derived and synthetic small molecules act on chronic inflammatory conditions.':
    'Prof. Tümer, doğal ürün kökenli ve sentetik küçük moleküllerin kronik enflamatuvar durumlardaki etkisini araştırmak üzere ekibini ÇOMÜ’de kurdu.',
  'The group develops pharmacological lead compounds for the prevention and treatment of chronic diseases, particularly cancer and inflammation, bringing together in vitro and in vivo assays, multi-omic tools, and in silico modelling with ADMET.':
    'Grup, başta kanser ve enflamasyon olmak üzere kronik hastalıkların önlenmesi ve tedavisi için farmakolojik öncü bileşikler geliştiriyor; in vitro ve in vivo deneyleri, çoklu omik araçları ve ADMET ile in siliko modellemeyi bir arada yürütüyor.',
  'M.Sc.': 'Yüksek lisans',
  'Ph.D.': 'Doktora',
  'Middle East Technical University, Ankara': 'Orta Doğu Teknik Üniversitesi, Ankara',
  'Postdoctoral researcher': 'Doktora sonrası araştırmacı',
  'NIH-funded International Research Training Center for Botanicals and Metabolic Syndrome, Rutgers University, New Jersey':
    'NIH destekli Botanikler ve Metabolik Sendrom Uluslararası Araştırma ve Eğitim Merkezi, Rutgers Üniversitesi, New Jersey',
  'Scientific Commissioner': 'Bilimsel komisyon üyesi',
  'Scientific Research Coordination Unit, ÇOMÜ': 'Bilimsel Araştırma Projeleri Koordinasyon Birimi, ÇOMÜ',
  'Dean, Faculty of Applied Sciences': 'Dekan, Uygulamalı Bilimler Fakültesi',
  'Also University Executive Board member and Senate member': 'Aynı dönemde Üniversite Yönetim Kurulu ve Senato üyesi',
  'NAWA Stanisław Ulam Programme': 'NAWA Stanisław Ulam Programı',
  'Pin1–Nrf2–Keap1 axis in premature senescence and physiological aging of endothelial cells, Jagiellonian University, Kraków':
    'Endotel hücrelerinin erken yaşlanması ve fizyolojik yaşlanmasında Pin1–Nrf2–Keap1 ekseni, Jagiellonian Üniversitesi, Krakov',

  // People
  'The team': 'Ekibimiz',
  Everyone: 'Hepsi',
  Faculty: 'Öğretim üyeleri',
  'Prof. Dr.': 'Prof. Dr.',
  'Asst. Prof.': 'Dr. Öğr. Üyesi',
  'Ph.D. candidate': 'Doktora öğrencisi',
  'M.Sc. student': 'Yüksek lisans öğrencisi',
  'Former members': 'Eski üyeler',
  'Former member': 'Eski üye',
  'Ph.D. candidate, 2018–2023': 'Doktora öğrencisi, 2018–2023',
  'Ph.D. candidate, 2019–2023': 'Doktora öğrencisi, 2019–2023',
  'Ph.D. candidate, 2021–2023': 'Doktora öğrencisi, 2021–2023',
  'M.Sc., graduated': 'Yüksek lisans, mezun oldu',

  // Publications
  'Selected papers, 2022–2026': 'Seçilmiş yayınlar, 2022–2026',
  Cancer: 'Kanser',
  Inflammation: 'Enflamasyon',
  'Natural products': 'Doğal ürünler',
  Computational: 'Hesaplamalı',
  'Copy BibTeX': 'BibTeX kopyala',
  'BibTeX copied': 'BibTeX kopyalandı',
  'Copy failed': 'Kopyalanamadı',
  'BibTeX copied to the clipboard': 'BibTeX panoya kopyalandı',
  'Copying failed': 'Kopyalama başarısız',
  'Journals we have published in': 'Yayın yaptığımız dergiler',

  // News
  'From the lab': 'Laboratuvardan',
  Memories: 'Anılar',
  'Years together': 'Birlikte geçen yıllar',
  'Lab days, conferences, graduations and dinners together.': 'Laboratuvar günleri, kongreler, mezuniyetler ve birlikte yenen yemekler.',
  'A collage of group photos from the lab, events and celebrations over the years':
    'Yıllar içinde laboratuvardan, etkinliklerden ve kutlamalardan grup fotoğraflarının kolajı',
  'May 2025': 'Mayıs 2025',
  'September 2024': 'Eylül 2024',
  'Jan 2025': 'Oca 2025',
  'Dec 2024': 'Ara 2024',
  'Sep 2024': 'Eyl 2024',
  'Aug 2024': 'Ağu 2024',
  'Jul 2024': 'Tem 2024',
  'Welcome back from Poland': 'Polonya’dan dönüş',
  "A barbecue to celebrate Prof. Tümer's return from her research stay in Kraków.":
    'Prof. Tümer’in Krakov’daki araştırma döneminden dönüşünü kutlamak için bir mangal.',
  'Group members and families around an outdoor table at a barbecue':
    'Mangalda, açık havada bir masanın çevresinde grup üyeleri ve aileleri',
  'M.Sc. defense: Hazal Nazlıcan Atalay': 'Yüksek lisans tez savunması: Hazal Nazlıcan Atalay',
  'Selagibenzophenone B derivatives as PARP-1 inhibitors in the treatment of castration-resistant prostate cancer.':
    'Kastrasyona dirençli prostat kanserinin tedavisinde PARP-1 inhibitörü olarak selagibenzofenon B türevleri.',
  'Group members in front of the projected thesis title after the defense':
    'Savunmanın ardından, perdeye yansıyan tez başlığının önünde grup üyeleri',
  'A HOT article in RSC Medicinal Chemistry': 'RSC Medicinal Chemistry’de HOT makale',
  "Our work on isothiocyanate derivatives was selected among the journal's HOT articles.":
    'İzotiyosiyanat türevleri üzerine çalışmamız derginin HOT makaleleri arasına seçildi.',
  '2024 in review': '2024’e bakış',
  'Four new articles, internships for our undergraduates, and many new projects accepted.':
    'Dört yeni makale, lisans öğrencilerimize stajlar ve kabul edilen pek çok yeni proje.',
  'First TÜSEB A1-01 project at ÇOMÜ': 'ÇOMÜ’de ilk TÜSEB A1-01 projesi',
  "Erol Kestek's project on a fluorene compound and Wnt/β-catenin-mediated microglial polarization was accepted under TÜSEB A1-01.":
    'Erol Kestek’in bir floren bileşiği ve Wnt/β-katenin aracılı mikroglial polarizasyon üzerine projesi TÜSEB A1-01 kapsamında kabul edildi.',
  'NAWA Stanisław Ulam award': 'NAWA Stanisław Ulam ödülü',
  'Prof. Tümer was awarded the Ulam Programme for research at Jagiellonian University, Kraków, hosted by Dr. Anna Grochot-Przęczek.':
    'Prof. Tümer, Dr. Anna Grochot-Przęczek’in ev sahipliğinde Krakov’daki Jagiellonian Üniversitesi’nde araştırma yapmak üzere Ulam Programı’na seçildi.',
  'SelB-1 published': 'SelB-1 yayımlandı',
  'A dual topoisomerase I/II inhibitor, published in ACS Bio & Med Chem Au.':
    'ACS Bio & Med Chem Au’da yayımlanan ikili topoizomeraz I/II inhibitörü.',
  'Erasmus+ in Vienna': 'Viyana’da Erasmus+',
  'Harun Efe Bozaslan joined the Upper Airway Research Laboratory at the Medical University of Vienna.':
    'Harun Efe Bozaslan, Viyana Tıp Üniversitesi’ndeki Üst Solunum Yolu Araştırma Laboratuvarı’na katıldı.',
  'Internship in medical genetics': 'Tıbbi genetikte staj',
  'Erol Kestek interned at the Medical Genetics Laboratory, Ümraniye Training and Research Hospital, University of Health Sciences.':
    'Erol Kestek, Sağlık Bilimleri Üniversitesi Ümraniye Eğitim ve Araştırma Hastanesi Tıbbi Genetik Laboratuvarı’nda staj yaptı.',

  // Footer
  'Write to us': 'Bize yazın',
  Address: 'Adres',
  Elsewhere: 'Başka yerlerde',
  'ÇOBİLTUM, Science and Technology Application and Research Center': 'ÇOBİLTUM, Bilim ve Teknoloji Uygulama ve Araştırma Merkezi',
  '1st floor': '1. kat',
  'Terzioğlu Campus': 'Terzioğlu Yerleşkesi',
  '1st floor, Terzioğlu Campus': '1. kat, Terzioğlu Yerleşkesi',

  // Command palette and inspector
  Section: 'Bölüm',
  Publication: 'Yayın',
  Target: 'Hedef',
  Grant: 'Proje',
  Person: 'Kişi',
  Structure: 'Yapı',
  'Jump to section': 'Bölüme git',
  Go: 'Git',
  'Inspect in 3D': '3B incele',
  'Go to funding': 'Desteklere git',
  'Go to people': 'Ekibe git',
  Copied: 'Kopyalandı',
  'open DOI': 'DOI aç',
  'Structure inspector · Mol*': 'Yapı inceleyici · Mol*',
  'Close the 3D inspector': '3B inceleyiciyi kapat',
  Representation: 'Gösterim',
  Cartoon: 'Karikatür',
  'Molecular surface': 'Moleküler yüzey',
  'Pocket focus': 'Cebe odak',
  'Z-slice': 'Z-dilimi',
  Organism: 'Organizma',
  Method: 'Yöntem',
  Resolution: 'Çözünürlük',
  'Primary citation': 'Birincil kaynak',
  'In our work': 'Bizim çalışmamızda',
  'Keap1 Kelch domain with the Nrf2 DLGex peptide': 'Nrf2 DLGex peptidiyle Keap1 Kelch alanı',
  'Human PIN1 peptidyl-prolyl cis-trans isomerase': 'İnsan PIN1 peptidil-prolil cis-trans izomerazı',
  'Human NLRP3 NACHT domain with an inhibitor': 'İnhibitörlü insan NLRP3 NACHT alanı',
  'Human PARP1 catalytic domain with talazoparib': 'Talazoparib ile insan PARP1 katalitik alanı',

  // Platform Scrollytelling & 3D
  'Inspect in Mol*': 'Mol* ile incele',
  'KEAP1 β-propeller and NRF2 peptide, PDB 3WN7': 'KEAP1 β-pervanesi ve NRF2 peptidi, PDB 3WN7',
  '3D tumour spheroid': '3B tümör sferoidi',
  Overview: 'Genel görünüm',
  'Cross-section': 'Kesit',
  'Peptide isolation': 'NRF2 peptidi',
  'Target & PPI Architecture': 'Hedefler ve protein etkileşimleri',
  'Where do two proteins meet? We map the non-covalent contacts between KEAP1 and NRF2, and between PIN1 and NRF2. Atomic structures also show us where small molecules bind to NLRP3 and PARP-1.':
    'İki protein nerede temas eder? KEAP1 ile NRF2 ve PIN1 ile NRF2 arasındaki kovalent olmayan temasları haritalıyoruz. Atom düzeyindeki yapılar, küçük moleküllerin NLRP3 ve PARP-1 üzerinde nereye bağlandığını da gösteriyor.',
  'Rational Lead Design & In Silico Screening': 'İlaç adayı tasarımı ve bilgisayar destekli tarama',
  'Which molecules fit the pocket and stay there? We use docking and molecular dynamics to compare natural products, synthetic compounds and existing drugs. ADMET predictions help us decide which candidates to study further.':
    'Hangi moleküller bağlanma cebine yerleşir ve orada kalır? Doğal ürünleri, sentetik bileşikleri ve mevcut ilaçları moleküler kenetlenme ve dinamik simülasyonlarıyla karşılaştırıyoruz. ADMET tahminleriyle hangi adayları daha ayrıntılı inceleyeceğimize karar veriyoruz.',
  'Interface Dissection & Mechanism': 'Bağlanma yüzeyi ve etki mekanizması',
  'A cross-section reveals buried pockets that can change shape as proteins move. We ask how these interactions affect the GPX4/GSH defence against ferroptosis, ageing in blood vessels and NLRP3 activation in microglia.':
    'Kesit, protein hareket ettikçe şekil değiştirebilen iç cepleri görünür kılıyor. Bu etkileşimlerin ferroptoza karşı GPX4/GSH savunmasını, damarlardaki yaşlanmayı ve mikrogliada NLRP3 aktivasyonunu nasıl etkilediğini araştırıyoruz.',
  '3D Tumor Spheroids & Translational Validation': '3B tümör sferoidlerinde doğrulama',
  'Does a molecular effect persist in a three-dimensional tumour? We study triple-negative breast cancer and castration-resistant prostate cancer in spheroids. Immune co-cultures, anti-PD-1 assays, flow cytometry and preclinical models help us assess the response.':
    'Bir molekülün etkisi üç boyutlu bir tümörde de sürer mi? Üçlü negatif meme kanserini ve kastrasyona dirençli prostat kanserini sferoidlerde inceliyoruz. Yanıtı değerlendirmek için bağışıklık hücreleriyle ortak kültürlerden, anti-PD-1 deneylerinden, akış sitometrisinden ve klinik öncesi modellerden yararlanıyoruz.',

  // Swiss Specimen Index (ModelStrip)
  'Experimental systems': 'Deneysel sistemler',
  '06 specimens': '06 model sistem',
  'Cellular, 3D spheroid and in vivo systems used across the group’s programmes.':
    'Grubun araştırma programlarında kullanılan hücresel, 3B sferoid ve in vivo sistemler.',
  'No.': 'No.',
  'Specimen & scale': 'Sistem ve ölçek',
  'Question & focal readouts': 'Araştırma sorusu ve odak göstergeleri',
  'Linked work': 'İlişkili çalışma',
  '3D spheroid co-culture': '3B sferoid ortak kültürü',
  '3D spheroid model': '3B sferoid modeli',
  'Immune co-culture': 'Bağışıklık ortak kültürü',
  'Neuroinflammation model': 'Nöroenflamasyon modeli',
  'Vascular senescence model': 'Damar yaşlanması modeli',
  'In vivo preclinical': 'In vivo preklinik',
  'Immune rim': 'Bağışıklık sınırı',
  'Proliferating outer layer': 'Çoğalan dış katman',
  'Hypoxic core': 'Hipoksik çekirdek',
  'Outer proliferative shell': 'Dış çoğalma kabuğu',
  'Quiescent inner layer': 'Sessiz iç katman',
  'Core penetration': 'Çekirdeğe geçiş',
  'T-cell activation': 'T hücresi aktivasyonu',
  'Exhaustion markers': 'Tükenme belirteçleri',
  'Tumour–T-cell contact': 'Tümör–T hücresi teması',
  'IL-1β secretion': 'IL-1β salımı',
  'Nitrosative stress': 'Nitrozatif stres',
  'Senescent morphology': 'Yaşlanan hücre morfolojisi',
  'PIN1–NRF2–KEAP1 axis': 'PIN1–NRF2–KEAP1 ekseni',
  'Antioxidant response': 'Antioksidan yanıt',
  'Tumour volume kinetics': 'Tümör hacmi kinetiği',
  'Systemic tolerability': 'Sistemik tolere edilebilirlik',
  'In vivo validation': 'In vivo doğrulama',
  'NLRP3 finding': 'NLRP3 bulgusu',
  'Translational validation': 'Translasyonel doğrulama',

  // Findings Monograph Plates & FindingSteps
  'Select a step to trace each published mechanism. All figures and measurements come directly from the peer-reviewed studies.':
    'Yayımlanmış her mekanizmayı adım adım izlemek için bir aşama seçin. Tüm değerler ve ölçümler doğrudan hakemli çalışmalardan alınmıştır.',
  'Mechanism steps': 'Mekanizma adımları',
  'Records and abstracts via PubMed. Each plate links the paper itself.':
    'Kayıtlar ve özetler PubMed üzerinden. Her plaka doğrudan yayına bağlanır.',
  'Topoisomerases I & II ↓': 'Topoizomeraz I ve II ↓',
  'Apoptosis —': 'Apoptoz —',
  'Lipid peroxidation ↑': 'Lipit peroksidasyonu ↑',
  'Glutathione ↓': 'Glutatyon ↓',
  'G1 cell-cycle arrest': 'G1 hücre döngüsü durması',
  'Bax, caspase-3 ↑': 'Bax, kaspaz-3 ↑',
  'Bcl-2 ↓': 'Bcl-2 ↓',
  '01 Willow leaf': '01 Söğüt yaprağı',
  '02 Salicylates': '02 Salisilatlar',
  '03 COX-2': '03 COX-2',
  '04 Dual-acting': '04 İkili etkili',
  'H₂S release': 'H₂S salımı',
  'The researchers studied how compounds release hydrogen sulfide.':
    'Araştırmacılar bileşiklerin nasıl hidrojen sülfür saldığını inceledi.',
  'The new series released H₂S slowly and in greater amounts than ADT-OH.':
    'Yeni seri H₂S’yi yavaşça ve ADT-OH’den daha fazla miktarda saldı.',
  'The methionine derivative was the most active in MCF-7 cells.':
    'MCF-7 hücrelerinde en etkili bileşik metiyonin türeviydi.',
  Enzymes: 'Enzimler',
  'COX-1 and COX-2 are two forms of the same enzyme.': 'COX-1 ve COX-2 aynı enzimin iki farklı biçimidir.',
  Inhibition: 'Baskılama',
  'The compounds inhibited COX-2 more strongly than COX-1.':
    'Bileşikler COX-2’yi COX-1’den daha güçlü baskıladı.',
  Selectivity: 'Seçicilik',

  // Methods Protocol Folio
  'Laboratory & computational protocols': 'Laboratuvar ve hesaplamalı protokoller',
  'Signal observables': 'Ölçülen sinyaller',
  'Descriptive methodology notes across experimental and in silico assays.':
    'Deneysel ve in siliko yöntemlere ilişkin açıklayıcı metodoloji notları.',
  'We count cells by their signals. A marker on the surface can indicate early cell death. Dye inside the cell points to membrane damage.':
    'Hücreleri sinyallerine göre sayıyoruz. Yüzeydeki işaret, hücre ölümünün erken bir belirtisi olabilir. Hücreye giren boya ise zar hasarına işaret eder.',
};

/** The Turkish for `s`, or undefined when the string has no translation yet. */
export function trOf(s: string): string | undefined {
  const t = TR[s];
  return t && t !== s ? t : undefined;
}


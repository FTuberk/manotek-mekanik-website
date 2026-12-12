# Manotek — sıfırdan tasarım

24 Ekim 2026. Bu kayıt, önceki tasarımın reddedilmesinden sonra yapılan
ikinci ve tam yeniden yapımı anlatır.

## Somut değişiklik

Önceki 27 arayüz kaynak dosyası kaldırıldı. Tüm sayfa HTML'leri yeni
`tools/build.mjs` üreticisinden çıkıyor; görünüm `src/site.css`, davranışlar
`src/app.js`, 3B model `src/scene.js` içinde yeniden yazıldı. Önceki
bölüm şablonları veya sonradan eklenen bir görünüm katmanı kullanılmıyor.
Silme öncesi proje, node_modules/dist/.git hariç arşivlendi:

`/Users/mertkirkagac/.codex/visualizations/2026/10/24/01a16df9-67bc-7e90-b80d-5bfcf4aab7e9/manotek-before-full-rebuild.tar.gz`

Şirket anlatısı ve hukuki metinler saf içerik verisine taşındı. Hizmet
kapsamları, beş sektörün açıklamaları, adres ve resmî logo korunuyor.

## Görsel referanslar

[Landing.love](https://www.landing.love/) ve
[Awwwards Scrolling](https://www.awwwards.com/websites/scrolling/)
kullanıldı. Aşağıdaki üç örneğin görsel kompozisyonları özellikle incelendi.
Galerilerdeki bütün sitelerin tek tek incelendiği iddia edilmiyor.

| Seçilen referans | İncelenen özellik | Manotek'e uygulanan karşılığı |
| --- | --- | --- |
| [Montfort — Landing.love](https://www.landing.love/sites/mont-fort/) · [Site](https://mont-fort.com/) | Sahneyi dolduran mekânsal nesne ve küçük gezinme | Tam ekran mekanik heykel, serbest boşluk ve kompakt menü |
| [Terminal Industries — Landing.love](https://www.landing.love/sites/terminal-industries/) · [Site](https://terminal-industries.com/) | Endüstriyel nesnenin ana görsel olması, sinematik koyu ışık | Metalik türbin, gece mavisi ışık, kısa ve büyük başlık |
| [Heimdall Power — Awwwards](https://www.awwwards.com/sites/heimdall-power) · [Site](https://www.heimdallpower.com/) | Fiziksel donanımı kaydırma anlatısına dönüştürme, teknik ürünün güçlü sahnelenmesi | Parçaları kaydırmayla ayrılan özgün Three.js modeli ve ikinci anlatım bölümü |

Landing.love kayıtlarının büyük galeri görselleri ve Heimdall'ın canlı ilk
sahnesi incelendi. Heimdall'ın sonraki akışında çerez arayüzü görüşü
engelledi; bütün sahnelerinin incelendiği iddia edilmiyor. Referansların kodu,
modelleri, fotoğrafları veya marka varlıkları alınmadı. Türbin; kanatlar,
gövde, ön halka, bağlantılar ve ölçü çemberiyle koddan üretildi.

## Son tipografi ve sadeleştirme kararı

Kullanıcının küçük dekoratif yazıları kaldırma, numaraları çıkarma, fontu
ve header'ı yeniden değerlendirme isteği üzerine görünüm sadeleştirildi.
Örnekteki “MEKANİK MÜHENDİSLİK & UYGULAMA” satırı dahil tüm dekoratif
üst etiketler kaldırıldı. Ana içerik, form etiketleri, hata mesajları,
hukuki metin ve adres gibi işlevsel bilgiler korundu. 01/02 numaraları,
fotoğraf üstündeki küçük etiketler, tekrarlanan sloganlar ve küçük manifesto
görseli çıkarıldı. Harita ve harita bağlantıları kaldırıldı.

| Aile | Bu düzen için değerlendirme | Karar |
| --- | --- | --- |
| [Switzer](https://www.fontshare.com/fonts/switzer) | Aynı ailede sakin gövde ve belirgin büyük başlık; Türkçe uzun kelimelerde düzenli ritim | Seçildi; başlık 500, metin 400, arayüz 400–500 |
| [General Sans](https://www.fontshare.com/fonts/general-sans) | Yakın bir grotesk alternatifi; bu tasarımda Switzer'ın daha ölçülü harf ritmi tercih edildi | Resmî değişken dosyası ve Türkçe kapsamı incelendi; seçilmedi |
| [Instrument Sans](https://github.com/Instrument/instrument-sans) | Genişlik ve stil alternatifleri güçlü; bu site tek, tutarlı bir aileyle çözülebiliyor | Resmî proje/specimen bilgileri değerlendirildi; seçilmedi |
| Clash Display + Satoshi | Önceki sürümün başlık/gövde eşleşmesi; sadeleşen arayüzde iki aile arasındaki ayrım gereksiz kaldı | Önceki tercih değiştirildi |

Bu bir tasarım tercihidir; bütün projeler için tek bir “en iyi font” iddiası
yoktur. Switzer ve General Sans resmî Fontshare paketleri indirildi.
Gerçek WOFF2 dosyaları FontTools ile incelendi: Switzer wght 100–900,
General Sans wght 200–700. İkisinde de ÇĞİÖŞÜçğıöşü eksiksiz.
Switzer'ın özgün WOFF2 dosyası değiştirilmeden yerelden sunulur. Paketindeki
ITF FFL 2.0 metni korunur; ziyaretçiden harici font servisine istek gitmez.

## Header incelemesi

[Terminal Industries](https://terminal-industries.com/) header'ı bu turda
canlı görsel olarak yeniden incelendi; [Heimdall Power](https://www.heimdallpower.com/)
ve önceki referans incelemesiyle birlikte bağlantı hiyerarşisi değerlendirildi.
Manotek'in az sayıdaki sayfası için geniş bir mega menüye ihtiyaç yok.

Kenarlı yüzen kutu kaldırıldı. Logo solda, ana bağlantılar sağda, tek bir
İletişim çağrısı en sağda. Masaüstünde ikinci bir menü düğmesi görünmez.
Bağlantılar 14 px; mobilde menü ve iletişim ayrı, rahat dokunma hedefleridir.
Kaydırmada zemin koyulaşır ve header küçülür. Mobil menü numarasızdır;
Escape ve odak döngüsü korunur. Masaüstüne geçerken açık mobil menü kapanır.

## Görsel düzeni

Dört uzmanlık fotoğrafının içeriği ve kadrajları incelendi. Her fotoğrafa
özgü object-position tanımlandı. Fotoğrafların altındaki küçük etiketler
kaldırılarak başlık, kısa açıklama ve tek bağlantı bırakıldı. Kurumsal
sorumluluk bölümünün dikey görsel alanında, yatay klima santrali fotoğrafı
yerine mevcut dikey tesisat fotoğrafı kullanıldı; aşırı kırpma azaltıldı.
Yeni veya temsili bir proje fotoğrafı üretilmedi.

## Yeni sayfa mimarisi

- Ana sayfa: 3B türbin → kaydırmayla açılan parçalar → büyük manifesto →
  dört üst üste gelen fotoğraf sahnesi → beş sektörün seçilebilir sahneleri →
  yörüngeli büyük iletişim çağrısı.
- Kurumsal: mimari açılış → kobalt editoryal anlatı → altı ilke →
  görsel ve sorumluluk zinciri → İzmir odağı.
- Uzmanlıklar: büyük başlık ve bölüm bağlantıları → dört görsel,
  açıklama ve açılır teknik kapsam.
- Sektörler: mimari açılış → beş büyük fotoğraf ve korunan sektör anlatıları.
- İletişim: büyük tipografik giriş → çizgili geniş form → adres ve
  adres metni; harita kaldırıldı.
- Hukuki sayfalar: ortak koyu başlık, metin gezinmesi, korunmuş semantik içerik.

Palet: gece #080b10, panel #10151d, metin #edf2f7, buz #9ed7ff,
kobalt #294dff. Fotoğraflar mevcut lisanslı stok varlıklardır; Manotek'e ait
proje arşivi gibi sunulmaz. Yeni açılışta eski hero fotoğrafı kullanılmaz.

## Hareket ve teknik sınırlar

Kaydırma doğal tarayıcı kaydırmasıdır. ScrollTrigger açılışı kısa süre
sabitler, parça konumunu kaydırmaya bağlar ve metni ikinci bölüme geçirir.
Hizmet sahneleri CSS sticky ve sınırlı ölçek/parlaklık değişimi kullanır.
Azaltılmış harekette sabitleme, dönme ve bu koreografi kapanır.

Three.js modülü yalnızca ana sayfada dinamik yüklenir. WebGL yoksa SVG
poster kullanılır. Hareket düğmesi, ekran dışı gözlemi ve sekme görünürlüğü
çizimi kontrol eder. Üretimde 3B modül yaklaşık 522 kB ham / 132 kB gzip;
Vite'ın 500 kB parça uyarısı bu modülden gelir. Gerçek düşük donanımlı
telefonlarda FPS ölçümü yapılmadı. Lighthouse puanı veya ödül iddia edilmez.


## Üçüncü tur — Awwwards referanslı deneyim (11 Kasım 2026)

[Awwwards](https://www.awwwards.com/) mimarlık, kurumsal ve endüstriyel
kategorileri tarandı; canlı olarak açılan ve incelenenler:

| Referans | Ödül | Alınan ders | Manotek karşılığı |
| --- | --- | --- | --- |
| [Structure Consulting Engineers](https://www.awwwards.com/sites/structure-consulting-engineers) · [Site](https://structureengineering.com.au/) | Honorable Mention, 13 Eki 2026 | Mühendisliği görüntüyle anlatma, maske açılımı, kaydırmayla renklenen metin | Çerçeveden açılan fotoğraflar, boyanan manifesto |
| [MECHA](https://www.awwwards.com/sites/mecha) · [Site](https://mecha-xyz.webflow.io/) | Site of the Day | Endüstriyel konuya teknik, soğuk ve kesin bir arayüz dili | Sistem dizini, ölçü ızgarası, akış göstergeleri |
| [Arsenals](https://www.awwwards.com/sites/arsenals) · [Site](http://www.arsenals.com/) | — | Tek sinematik kaydırma anlatısı | Sabitlenen röntgen anlatısı |
| [STILL / FORM](https://www.awwwards.com/sites/still-form) · [Site](https://stillform.homes/) | — | Sakin, fildişi, editoryal galeri ritmi | Yatay sektör galerisi, açık palet |

Canlı WebGL sahnelerinin bir kısmı inceleme tarayıcısında çizilmedi; bu
yüzden o sitelerin bütün sahnelerinin görüldüğü iddia edilmez. Hiçbir
referansın kodu, modeli veya görseli alınmadı.

Ana fikir: “Yapının görünmeyen gücü” sloganını doğrudan deneyime çevirmek.
Yapının kabuğu kaydırmayla şeffaflaşır ve Manotek'in dört hizmet alanı
binanın içinde, gerçek konumlarında (çatı soğutma grupları, klima santrali
ve kanallar, su deposu ve kolon hatları, PV dizisi ve kablo tavası) görünür.
Önceki kararlar korunur: dekoratif üst etiket ve 01/02 numarası yoktur;
sistem dizini yalnızca gezinme işlevi görür.

Erişilebilirlik: azaltılmış harekette sabitleme, yumuşak kaydırma,
açılış ve geçişler kapanır; bölümler normal akışta okunur. Etkin olmayan
bölüm metinleri `inert` olur. WebGL yoksa SVG çizimi görünür.

## Dördüncü tur — rötuş (11 Kasım 2026)

- İmlece bağlı her şey kaldırıldı: özel imleç, röntgen merceği, mıknatıslı
  düğmeler ve 3B sahnedeki fare paralaksı. Mercek çizimleri silindi.
- Oklar yerine sitenin boru/vana diliyle uyumlu “düğüm” simgesi geldi;
  açılır listede de ok yerine halka-nokta göstergesi var.
- 3B sahnedeki yanıp sönme giderildi: cam ve cephe çizgileri döşeme
  kenarlarıyla aynı düzlemdeydi (z-fighting); yarı saydam parçaların çizim
  sırası kamera hareket ettikçe değişiyordu (artık sabit). Kamera derinlik
  aralığı daraltıldı, akış noktaları her zaman görünür çizilir, SVG yedekten
  3B'ye geçişteki parlama kaldırıldı, tuval ilk kare hazır olunca belirir.
- Hiç kullanılmayan yatay uzmanlık fotoğrafları röntgen bölümlerine
  yerleştirildi; bütün fotoğraflara ortak marka ayarı ve keskinleştirme
  uygulandı; her sayfaya kendi 1200×630 paylaşım görseli verildi.

## Beşinci tur — fotoğrafların yenilenmesi (11 Kasım 2026)

Dokuz fotoğrafın tamamı Unsplash'ta (yalnızca ücretsiz lisans, Unsplash+
hariç) yeniden arandı; 150'yi aşkın aday temas baskılarıyla karşılaştırıldı.
Her finalistin Unsplash sayfasındaki indirme sayısı kontrol edildi:
1,3 milyon ve 183 bin kez indirilmiş “herkesin kullandığı” ofis kareleri
elendi. Logolu üretici tanıtım fotoğrafı (ısı pompaları), aşırı HDR işlenmiş
pompa dairesi, çamaşırlı konut cephesi, cam kapılarında AVM logosu bulunan
ofis ve 3B render görünümlü lobi kareleri reddedildi. Seçilenler 11–4.322
indirme arasında, 3600 px kaynaklı, konuyu doğrudan gösteren kareler:
klima santrali ve kanallar, paslanmaz kanal menfezi, vana istasyonu, çatı PV
dizisi, tavanında HVAC üniteleri görünen endüstriyel hacim, cam atriyum,
tavanında girdaplı menfezler bulunan ofis, kavisli camlı hastane koridoru ve
kavisli balkonlu konut. Kaynaklar `ASSET_SOURCES.md` ve `design/_credits.json`.

## Altıncı tur — font, header, metin ve sıfır hata denetimi (13 Kasım 2026)

- **Font:** Archivo + IBM Plex yerine Hubot Sans + Mona Sans (gerekçe ve
  doğrulama `ASSET_SOURCES.md` içinde).
- **Header:** [landing.love menü koleksiyonu](https://www.landing.love/section/menu/)
  tarandı; [ON.energy](https://www.landing.love/sites/on-energy/) karo
  header'ı esas alındı (enerji/altyapı sektörü, mühendislik paneli hissi).
  Manotek'te açık palete uyarlandı: logo karosu, üç eşit pano (Uzmanlıklar
  ve Sektörler alt menülü), lacivert İletişim karosu. Alt menüler düğmeyle
  (klavye/dokunmatik) ve fareyle açılır; Escape kapatır, odak geri döner.
- **Kapanış çağrısı:** daire içindeki simgeli düğme kaldırıldı; yerine
  durum ışığı noktasıyla başlayan, üzerine gelince çelik mavisiyle dolan hap
  düğme ve kısa bir açıklama geldi.
- **Metinler:** ana sayfa, kurumsal, uzmanlık, sektör, süreç ve iletişim
  metinleri ile sayfa açıklamaları uzman bir dille yeniden yazıldı; uydurma
  rakam, proje veya referans eklenmedi. Hukuki metinler değiştirilmedi.
- **Denetim:** 10 sayfa × 320/375/768/1024/1440/1920 px; satır çakışması,
  dikey ve yatay kırpılma, taşma, eksik glif, JS hatası, kırık görsel,
  tekrarlanan kimlik, kırık bağlantı — bulunan sorunlar (kapanış başlığının
  kırpılması, dar ekranda uzun başlıklar, 404 taşması) düzeltildi.

## Yedinci tur — hero sadeleştirmesi (13 Kasım 2026)

Hero'da yalnızca başlık ve 3B yapı kaldı. Alt metin ve “Sistemleri
keşfedin” bağlantısı kaldırıldı; yerine yazısız, ince bir kaydırma işareti
geldi. Sistem dizini hero'da gizlenir, anlatı başlayınca belirir.
Yapı sinematik bir girişle (uzaktan yaklaşma, hafif dönüş, alçalan bakış)
sahneye gelir ve logo perdesiyle senkron başlar; başlık satır satır yükselir.
Hero'da sistemlerin akışı camın ardında hafifçe görünür (“görünmeyen güç”
ipucu) ve kaydırınca röntgen anlatısına devredilir. Mobilde fildişi geçiş
yalnızca başlık bölgesindedir; yapı ortalanmış ve tam görünür. Başlık
320–1920 px arasında çakışma/kırpılma/taşma ölçümünden sıfır bulguyla geçti.
JS yüklenmezse başlık 3,5 sn sonra kendiliğinden görünür (güvenlik).

# Fotoğraf yerleşim planı — 24 Ekim 2026

Tüm sayfalarda 21 fotoğraf yerleşimi vardır; dokuz farklı kaynak kullanılır.
Aynı uzmanlık ve sektör ana sayfada ve ayrıntı sayfasında aynı fotoğrafla
anlatılır. Böylece bağlantının açtığı sayfa görsel olarak da tanınabilir.

| Yerleşim | Adet | Fotoğraf ve karar |
| --- | ---: | --- |
| Ana sayfa / İklimlendirme; Uzmanlıklar / İklimlendirme | 2 | `exp-hvac`: Carl Wragg'ın çatı tipi soğutma üniteleri. Önceki kanal fotoğrafı havalandırmayı tekrarlıyordu. Ekipman ritmi ve ısı değiştirici yüzeyler artık hizmeti ayırt ediyor. |
| Ana sayfa / Havalandırma; Uzmanlıklar / Havalandırma | 2 | `exp-ventilation`: Jan van der Wolf'un üç dairesel kanal ağzı. Açık renk borular, beton ve düzenli geometri; ekipman net, arka plan sakin. Mobilde merkez kanal kadrajda kalır. |
| Ana sayfa / Mekanik tesisat; Uzmanlıklar / Mekanik tesisat | 2 | `exp-mechanical`: Ricardo Gomez Angel'ın boru, vana ve ekipman ağı. Konu ve fotoğraf kalitesi uygun olduğundan korundu. Önceki dar görsel yerine yatay kaynakta tüm tesisat ağı görünür. |
| Ana sayfa / Enerji; Uzmanlıklar / Enerji | 2 | `exp-energy`: Rafael Moreno'nun fabrika çatısındaki PV dizileri. Panel yüzeyinin yakın planı yerine sistemin yapıyla ilişkisi ve uygulama ölçeği görünür. Dikey kadraj panel sıralarını izler. |
| Ana sayfa / Endüstri; Sektörler / Endüstri | 2 | `sector-industrial`: Declan Sun'ın çelik makaslı endüstriyel hacmi. Düzenli strüktür ve mekânsal derinlik nedeniyle korundu. |
| Ana sayfa / Ticari; Sektörler / Ticari | 2 | `sector-commercial`: Martin Robac'ın kat galerileri ve atriyumu. Önceki dosya adı ofis olmasına rağmen konu ticari yapıydı; doğru ad ve bölümle eşleştirildi. |
| Ana sayfa / Ofis; Sektörler / Ofis | 2 | `sector-office`: Essentia Media'nın açık planlı ofisi. Çalışma masaları, lineer menfezler ve aydınlatmalar birlikte görünür. Önceki tavan tesisatı, ofis fotoğrafı değildi. |
| Ana sayfa / Sağlık; Sektörler / Sağlık | 2 | `sector-health`: Burçak Çubukçu'nun Ankara'daki hastane koridoru. Klinik kapılar, korkuluklar ve havalandırma ayrıntıları yapının işlevini açıkça gösterir. Önceki genel koridor değiştirildi. |
| Ana sayfa / Konut; Sektörler / Konut | 2 | `sector-residential`: Jan van der Wolf'un düzenli balkon cephesi. Eski koyu ve yıpranmış yüzey yerine açık, ritmik, sakin mimari. |
| Kurumsal / kapak | 1 | `sector-industrial`, yatay/dikey sahne. Büyük yapı ölçeği ve çok disiplinli koordinasyon anlatısıyla eşleşir. Başlık için alt-sol karartma CSS katmanında uygulanır. |
| Kurumsal / Tasarımdan işletmeye | 1 | `exp-mechanical`, dikey ayrıntı. Düzenli bağlantı ve boru ağı, uygulama ve işletme kapsamını destekler. Eski boyalı tavan detayı kaldırıldı. |
| Sektörler / kapak | 1 | `sector-commercial`, kat galerileri. Birden fazla kullanım alanı fikrini taşır; ayrı ve tekrarsız bir dekoratif fotoğraf eklenmez. |

## Fotoğraf gerektirmeyen alanlar

- Ana sayfa açılışı: özgün türbin, fotoğraf gerektirmez.
- Kurumsal ilkeler ve bölgesel çalışma bilgisi: tipografi yeterlidir.
- Uzmanlıklar kapağı: bölüm bağlantıları ve başlık yeterlidir.
- İletişim: adres, form ve pinli konum haritası; dekoratif stok fotoğrafı yoktur.
- Hukuki sayfalar ve 404: işlevsiz stok fotoğraf eklenmez.

## Araştırma ve eleme

Unsplash ve Pexels üzerinde HVAC/chiller, havalandırma kanalları, çatı PV,
ofis, sağlık ve konut başlıkları ayrı ayrı araştırıldı. Seçilen tüm fotoğraflar
indirildikten sonra gerçek içerikleri ve kadrajları görsel olarak incelendi.
Kaynak sayfaları ve lisanslar `ASSET_SOURCES.md` içinde kayıtlıdır.

Havalandırma için karşılaştırılan 16628050 numaralı Pexels karesinde pencere
doğramaları konuyu kapatıyordu. 26753121 numaralı karede sarkan kablolar ve
aydınlatmalar kanal sisteminin önüne geçiyordu. Bu iki aday elendi; yerel
siteye eklenmedi. Eski konut görselinin yıpranmış yüzeyleri ve önceki sağlık
karesinin belirsiz yapı türü de değiştirme gerekçeleriydi.

## Kadraj ve yükleme

Tam genişlikteki sahneler için yatay 16:10, mobil ve bölünmüş sayfa düzeni
için dikey 4:5 kaynaklar üretilir. Her fotoğrafın odak koordinatı üreticide
tanımlıdır. Rastgele merkez kırpma ve düşük çözünürlüklü dikey dosyayı
masaüstüne büyütme kaldırıldı. Fotoğrafın kendi renkleri korunur; yazı
okunurluğu fotoğrafa işlenmeyen CSS gradyanlarıyla sağlanır.

## Açılış bağlantısı

Bağımsız dairesel aşağı oku kaldırıldı. Başlık ve açıklamayla aynı sol eksene
yerleşen, altı çizgili “Çözümleri keşfedin” bağlantısı kullanılır. Yönlü SVG,
hover ve klavye odağı vardır; bağlantı doğrudan uzmanlıklar bölümüne gider.
Dokunma alanı mobilde en az 48 px, kısa yatay pencerede en az 44 px'tir.

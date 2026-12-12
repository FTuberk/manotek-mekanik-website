# İşletme kaydı doğrulaması — 25 Ekim 2026

Adres araması yerine Google Maps'teki mevcut Manotek Mekanik kaydının resmi
gömme kodu kullanılıyor. İşletme adı, adres, gömme kimliği, haritada açma ve
yol tarifi hedefleri eşleştirildi. Üretim derlemesi başarılı.

# Doğrulama kaydı — metin revizyonu ve kullanım düzeltmeleri

24 Ekim 2026. Üretim önizlemesi: http://127.0.0.1:5181/

## İçerik ve yapı

| Kontrol | Sonuç |
| --- | --- |
| Üretim derlemesi | Başarılı |
| Kaynak ve dist: on HTML sayfası | Tek h1, benzersiz ID, geçerli yerel yollar ve çapalar |
| Görsel ve srcset yolları | Eksik dosya yok |
| JSON-LD | JSON olarak ayrıştırıldı |
| Kurumsal metin | Güncellenen tüm içerik blokları HTML'e aktarılmış |
| Dört hukuki metin | Kaynak AST içeriği aynen korunmuş |
| Önceki sadeleştirme | Dekoratif numaralar, üst etiketler ve harita eklenmedi |
| git diff --check | Hata yok |

Ana sayfa, Kurumsal, Uzmanlıklar, Sektörler ve İletişim metinleri;
başlık, açıklama, hizmet adı, bağlantı metni ve form dili açısından düzenlendi.
Kararlar ve düzeltilen sorunlar [CONTENT_REVIEW.md](CONTENT_REVIEW.md) içinde.

## Ekran ve klavye kontrolleri

- Ana beş sayfa 320×740, 390×844, 768×1024, 1024×768 ve 1440×1000
  ölçülerinde incelendi. Yatay belge veya başlık/metin taşması görülmedi.
- Kapanış düğmesi ayrıca 320 ve 390 pikselde ölçüldü; tümü bağlantı alanında.
- On üretim sayfası masaüstünde açıldı; kırık yüklenmiş görsel ve JavaScript
  hatası görülmedi. Henüz yüklenmemiş lazy görseller dosya yolu kontrolüyle kapsandı.
- 568×320 yatay mobil görünümünde önce başlığın alt kısmı ekran dışındaydı.
  Düzeltmeden sonra başlık 103–208 px arasında, 320 px yüksekliğe sığıyor;
  pin-spacer yok, hizmet kartları relative akışta.
- “İçeriğe geç” bağlantısı main öğesine klavye odağı taşıyor.
- Form kullanılamadığında gösterilen adres bağlantısı #adres hedefine gidiyor.
- 390×844 açılışı son metin ve koyu geçişle görsel olarak incelendi; başlığın
  metal yüzey üzerindeki okunaklılığı iyileştirildi.

## Form senaryoları

Gerçek projede gönderim uç noktası tanımlı değil. Bu durumda alanlar ve
gönderim düğmesi baştan devre dışı; kullanılabilirlik bilgisi görünür.
HTML'in varsayılan disabled durumu, JavaScript yüklenmezse de korunur.

Yapılandırılmış davranış, geçici yerel Vite sunucusu ve yerel HTTP test
hizmetiyle, yalnızca yapay ad ve example.com e-postası kullanılarak sınandı.

| Senaryo | Sonuç |
| --- | --- |
| Boş gönderim | Ad, e-posta ve proje alanları işaretlendi; ilk alana odaklandı |
| HTTP 500 | Hata metni gösterildi; yeniden deneme etkin kaldı |
| HTTP 200 | Başarılı yanıt metni gösterildi; form alanları temizlendi |
| Bekleyen istek | aria-busy=true ve gönderim düğmesi devre dışı |
| 15 saniye yanıt yok | İstek iptal edildi; zaman aşımı metni ve yeniden deneme etkin |
| Yapılandırılmamış üretim | Bilgilendirme görünür; fieldset disabled |

Gerçek kişiye veya harici mesaj hizmetine gönderim yapılmadı. Geçici test
hizmetleri durduruldu. Gerçek teslimat, hizmet uç noktası tanımlandıktan
sonra ayrıca doğrulanmalıdır.

## Korunan sınırlar

Switzer yerelden yükleniyor; Türkçe karakter kapsamı önceki incelemede
FontTools ile doğrulanmıştı. Hukuki metinler yeniden yorumlanmadı.
Three.js sahne modülü yaklaşık 522 kB ham / 132 kB gzip; Vite'ın 500 kB
uyarısı bu parçaya ait. Gerçek telefon donanımında FPS ölçümü veya Lighthouse
puanı iddia edilmez. Uzak sunucuya dağıtım yapılmadı.
# Fotoğraf revizyonu — 24 Ekim 2026

- 21 fotoğraf alanı tek tek eşleştirildi: ana sayfa 9, kurumsal 2,
  uzmanlıklar 4, sektörler 6. Altı yeni kaynak seçildi, üçü korundu.
- Dokuz kaynak için 54 WebP çıktının gerçek piksel boyutları manifestle
  karşılaştırıldı; üretim kopyaları dosya düzeyinde doğrulandı.
- On HTML sayfasındaki `src`, `srcset`, ikon ve sosyal kapak başvuruları
  incelendi: eksik dosya ve kullanılmayan public görsel yok.
- Beş ana sayfa, 320/390/768/1024/1440 px genişliklerinde tarayıcıda
  denetlendi (25 durum): yatay taşma ve görünür kırık fotoğraf yok.
  Sonuçlar `photo-qa.json` içinde kayıtlı.
- Dört uzmanlık, beş sektör ve iki kurumsal yerleşim masaüstünde görsel
  olarak incelendi. Mobilde yeni fotoğrafların ana konuları ve metin
  katmanları kontrol edildi; `<picture>` dikey dosyayı seçiyor.
- 568×320 yatay telefonda başlık ve yeni keşif bağlantısı ekran içinde;
  bağlantı 44 px yüksekliğinde, sahne sabitlemesi kapalı. Standart mobilde
  bağlantı 48 px yüksekliğinde. Bağlantı uzmanlıklar başlığına gidiyor.
- Mobil sektör sekmelerinde tıklanan veya klavyeyle seçilen ad ortalanıyor;
  Ofis sekmesi tam olarak görünür alanda ölçüldü. Ok tuşları paneli değiştiriyor.
- Kart animasyonundaki bütün kartı karartan `filter: brightness()` kaldırıldı.
  Fotoğrafla birlikte metni de karartması ve animasyon sırasında aşırı düşük
  parlaklığa inmesi önlendi; fotoğraf üstü gradyanları okunurluğu koruyor.
- `npm run build` başarılı. Dinamik Three.js parçasının mevcut boyut uyarısı
  devam eder; bu revizyonda Three.js veya font paketi eklenmedi.

# İletişim haritası — 24 Ekim 2026

Kullanıcının yeni isteği doğrultusunda Google Maps haritası eklendi. Bina
adresi şirketin kendi [LinkedIn kaydıyla](https://tr.linkedin.com/company/manotekmekanik)
eşleştirildi: Halkapınar, 1202/1. Sokak No:69, ofis 508. Kullanıcının düzeltmesi üzerine Google Maps üzerinde mevcut Manotek Mekanik
işletme kaydı doğrudan bulundu ve adresi doğrulandı. Google’ın Paylaş → Harita
yerleştirme ekranındaki resmi gömme kodu alındı. Harita, haritada açma ve yol
tarifi aynı işletme kimliğine bağlıdır: `0x14bbd93bbf19f201:0xf161c1d57e22c4ce`.
CID: `17393396358569968846`. Yeni işletme kaydı oluşturulmaz.

Şirket adı, açık adres, yol tarifi ve haritada açma bağlantıları aynı kartta.
Masaüstünde iki sütun; 800 px altında tek sütun. 320/390/768/1024/1440 px
ölçülerinde yatay taşma yok. Mobil harita yüksekliği 380/420 px, masaüstünde
560 px; yol tarifi dokunma alanı 54 px. Iframe başlığı, gecikmeli yükleme,
yerel harita kontrolleri ve yeni sekme bağlantılarında `noopener` kullanılır.
Google atıfları ve kontrolleri görünür bırakıldı; harita filtrelenmedi.
Çerez politikasındaki sağlayıcı açıklaması yeni entegrasyona göre güncellendi.


# Metin ve kullanım incelemesi

24 Ekim 2026. Sadeleştirilmiş tasarım, Switzer, numarasız bölümler ve
haritasız iletişim düzeni korunarak metinler düzenlendi.

## Editoryal yaklaşım

- Ana sayfa, Kurumsal, Uzmanlıklar, Sektörler, İletişim ve 404 metinleri
  açık, tutarlı bir kurumsal dile taşındı.
- Belirsiz sloganlar yerine hizmet kapsamı, proje gereksinimleri ve çalışma
  süreçleri anlatıldı. Ana marka başlığı “Yapının görünmeyen gücü.” korundu.
- Kesin sonuç vaat eden ve genelleme içeren cümleler, yapılan çalışmayı
  tanımlayan ifadelerle değiştirildi. Yeni referans, sertifika, müşteri,
  başarı oranı veya iletişim bilgisi eklenmedi.
- Hizmet adları ve bağlantı metinleri tutarlı hâle getirildi. “&” yerine
  Türkçe bağlaç kullanıldı; fotovoltaik için PV açılımı açıklandı.
- Form etiketleri, açıklamalar ve hata mesajları aynı dilde düzenlendi.
  Asgari mesaj uzunluğu hata metninde açıkça belirtildi.
- Dört hukuki metnin içeriği değiştirilmedi.

| Önce | Sonra |
| --- | --- |
| “Birbirini tamamlayan.” | “Mekanik çözümler.” |
| “Aynı bakış. Farklı yapılar.” | “Farklı yapılar. Ortak uzmanlık.” |
| “Üretim, ancak tüketimle örtüştüğünde anlamlıdır.” | Güneş enerjisi ve verimlilik çalışmalarını tüketim profiliyle birlikte anlatan hizmet açıklaması |
| “Bir fikir. Bir başlangıç.” | “Projenizi konuşalım.” |
| “Bu güzergâh bir yere çıkmıyor.” | “Aradığınız sayfa bulunamadı.” |

## Düzeltilen sorunlar

1. **Kısa/yatay ekran:** 568×320 görünümünde açılış başlığı ekranın altında
   kalıyordu. Kısa ekranlarda sahne sabitlemesi kapatıldı, başlık ve açıklama
   aynı ekrana sığdırıldı. Hizmet kartları normal belge akışına alındı.
2. **Kapanış çağrısı:** Yeni metnin 320 ve 390 pikselde düğmeyi kırpması,
   mobil yazı boyutu ayarlanarak giderildi. Düğmenin tamamı bağlantı alanında.
3. **Form kullanılabilirliği:** Gönderim hizmeti tanımlı değilken ziyaretçinin
   doldurduğu formun sonunda hata alması önlendi. Form baştan kullanılamaz
   olarak gösteriliyor; adres bilgisine bağlantı sunuluyor.
4. **Bekleyen gönderim:** Yapılandırılmış formda 15 saniye sonra isteği iptal
   eden zaman aşımı ve yeniden deneme durumu eklendi.
5. **Doğrulama durumu:** Alan hataları düzeltildiğinde eski doğrulama özeti
   gizleniyor. Gönderim verilerinin çevresindeki boşluklar temizleniyor.
6. **Mobil okunaklılık:** Açılış açıklaması kısaltıldı; metnin arkasındaki
   koyu geçiş güçlendirilerek metal yüzeyle çakışan başlık daha okunaklı hâle getirildi.
7. **Klavye erişimi:** İçeriğe geç bağlantısının hedefi odaklanabilir yapıldı.

Yapılandırılmış formun doğrulama, başarılı yanıt, HTTP hata ve zaman aşımı
senaryoları yalnızca yerel bir test hizmeti ve yapay verilerle sınandı.
Gerçek kişiye veya harici mesaj hizmetine gönderim yapılmadı. Gerçek teslimat
hizmeti projede hâlâ yapılandırılmamıştır.

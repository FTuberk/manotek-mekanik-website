# Varlık kaynakları — 11 Kasım 2026

Sitedeki dokuz fotoğrafın tamamı 11 Kasım 2026'da yenilendi. Seçim ölçütleri:
profesyonel mimari/teknik fotoğraf kalitesi, konuya doğrudan uygunluk
(sistemlerin kendisi görünür), açık palete uyum, en az 3600 px kaynak,
görünür marka/logo olmaması ve **az kullanılmış** olması. Her aday Unsplash
sayfasındaki indirme sayısıyla kontrol edildi: milyonlarca kez indirilen
“herkesin kullandığı” kareler elendi (seçilenler 11–4.322 indirme arasında).
Logolu üretici tanıtım fotoğrafları, aşırı HDR işlenmiş ve 3B/yapay görünümlü
kareler reddedildi. Fotoğraflar Manotek proje referansı olarak sunulmaz;
hizmet ve yapı türlerini anlatan temsili görsellerdir.

Hepsi ücretsiz Unsplash License kapsamındadır (Unsplash+ değildir); lisans
sayfası kontrol edildi. Ücretli/filigranlı varlık kullanılmaz.
Kaynak ve lisans kayıtları ayrıca `design/_credits.json` içinde bulunur.

| Yerel anahtar | Fotoğrafçı | Kaynak | Lisans |
| --- | --- | --- | --- |
| `exp-hvac` | Valyri Bosserman | [Fotoğraf](https://unsplash.com/photos/industrial-machinery-with-large-pipes-against-a-modern-glass-building-yK_1SeUSEVg) | [Unsplash License](https://unsplash.com/license) |
| `exp-ventilation` | Steve Pancrate | [Fotoğraf](https://unsplash.com/photos/a-close-up-view-of-a-metal-object-cI-2N2bV6Lo) | [Unsplash License](https://unsplash.com/license) |
| `exp-mechanical` | Jan Huber | [Fotoğraf](https://unsplash.com/photos/industrial-pipes-with-black-handwheels-lxsV5m4qFyM) | [Unsplash License](https://unsplash.com/license) |
| `exp-energy` | Bernd Dittrich | [Fotoğraf](https://unsplash.com/photos/a-large-array-of-blue-and-white-tiles-O6t9RkVkjNE) | [Unsplash License](https://unsplash.com/license) |
| `sector-industrial` | Craftsman Concrete Floors | [Fotoğraf](https://unsplash.com/photos/empty-modern-warehouse-interior-with-polished-concrete-floor-3lkaszxWfGc) | [Unsplash License](https://unsplash.com/license) |
| `sector-commercial` | Sina Neshat | [Fotoğraf](https://unsplash.com/photos/modern-building-interior-with-curved-glass-windows-ZWf1OffIDvo) | [Unsplash License](https://unsplash.com/license) |
| `sector-office` | Craig Lovelidge | [Fotoğraf](https://unsplash.com/photos/an-empty-conference-room-with-desks-and-chairs-bV5dFLEYecM) | [Unsplash License](https://unsplash.com/license) |
| `sector-health` | Arturo Esparza | [Fotoğraf](https://unsplash.com/photos/a-long-hallway-with-a-row-of-chairs-next-to-a-wall-ruHzyEwwZgo) | [Unsplash License](https://unsplash.com/license) |
| `sector-residential` | Marvin Alexander Avila | [Fotoğraf](https://unsplash.com/photos/modern-apartment-building-with-curved-balconies-vbHj0dVJC2A) | [Unsplash License](https://unsplash.com/license) |

## Yerel üretim

`design/photo-src/` yalnızca kullanılan dokuz fotoğrafın kaynaklarını içerir.
`tools/prepare-images.py` Python + Pillow + NumPy ile EXIF yönünü düzeltir,
dokuz fotoğrafın hepsine aynı ölçülü “marka ayarını” uygular (pozlama
dengelenir, gölgeler gece lacivertine, ışıklar sıcak fildişine çekilir,
doygunluk yumuşatılır), belirlenen odaklardan yatay 16:10 ve dikey 4:5
kadrajları üretir ve hafif çıktı keskinleştirmesi yapar. Ekipman veya mekân
içeriği değiştirilmez. Kaynak çözünürlüğünün üzerinde büyütme yapılmaz.
Aynı betik her sayfa için 1200×630 JPEG paylaşım görseli üretir
(`public/images/og/`).

Yatay WebP: 960, 1600, 2400 px. Dikey WebP: 480, 800, 1200 px.
Her dosya HTML `srcset` içinde kullanılır. `<picture>` mobilde dikey,
masaüstünde yatay sahneyi seçer; kısa yatay telefon ekranı yatay görsel alır.
Uzmanlık ayrıntılarında ve kurumsal uygulama alanında dikey kadraj kullanılır.
Dört uzmanlık fotoğrafının yatay kadrajı ana sayfadaki röntgen anlatısında,
ilgili sistem bölümünde “sahadan” görseli olarak yer alır.
Ekran dışındaki fotoğraflar gecikmeli, iç sayfa kapakları öncelikli yüklenir.
Tüm fotoğraflar yerelden sunulur; dış görsel servisine ziyaretçi isteği gitmez.

```sh
python3 tools/prepare-images.py  # Pillow ve NumPy gerekir
npm run build
```

Üretici eski JPG/WebP boyutlarını temizler. Kullanılmayan eski fotoğrafların
kaynakları ve eski `grade-images.py` kaldırıldı. Kullanılmayan logo varyantları
ve mükerrer JPEG logo da temizlendi. Eski logo `design/legacy/` altında arşivdedir.

## Marka ve özgün sahne

11 Kasım 2026'da müşterinin onayladığı yeni logo panosu
(`design/brand/manotek-brand-board.webp`) esas alındı: şerit biçimli “M”
simgesi, çizgisiz A'nın içinde çelik mavisi üçgen, orta çubuğu mavi E ve
“MEKANİK MÜHENDİSLİK” alt satırı. Palet: gece laciverti `#0B1F3B`,
çelik mavisi `#466A8E`, sıcak fildişi `#F4EDE3`, soğuk gri `#9BA6B2`.

`python3 tools/build-brand.py` simgeyi panodan ölçülen koordinatlarla,
MANOTEK sözcüğünü geometrik olarak yeniden çizer; alt satırı Hubot Sans'ın
ana hatlarına çevirir. SVG'ler font yüklemesine bağlı değildir.
Üretilenler (`public/images/brand/`): `logo` (tam yatay, alt satırlı),
`logo-compact` (başlık), `logo-stacked` (ortalanmış), `mark` (yalnız
simge); her birinin lacivert zemin için `-light` sürümü vardır. Favicon
(`.ico`, `.svg`) ve 180/192/512 px uygulama simgeleri de aynı betikten çıkar.
Eski `MANOTEK LOGO.svg` `design/legacy/` altında arşivlenmiştir.

Ana sayfadaki yapı kesiti ve mekanik sistemler `src/scene.js` içindeki özgün
prosedürel Three.js geometrisidir. WebGL yoksa `tools/build.mjs` içindeki
izometrik SVG çizimi görünür.

Yumuşak kaydırma için [Lenis](https://github.com/darkroomengineering/lenis)
(MIT) kullanılır; GSAP 3.14 SplitText ve ScrollTrigger eklentileri ücretsizdir. Harici model,
video veya başka bir siteden alınmış sahne kullanılmaz.

## Yazı karakteri

| Rol | Aile | Tasarım | Lisans | Dosyalar |
| --- | --- | --- | --- | --- |
| Başlıklar | [Hubot Sans](https://github.com/github/hubot-sans) — `font-stretch: 108%`, 600 | GitHub × Degarism Studio (Tobias Bjerrome Ahlin, Deni Anggara, Sebastian Carewe) | SIL OFL 1.1 | `hubot-sans-latin(-ext).woff2` |
| Metin ve arayüz | [Mona Sans](https://github.com/github/mona-sans) — 400–600, gerçek italik | aynı ekip | SIL OFL 1.1 | `mona-sans-latin(-ext)(-italic).woff2` |

Seçim (13 Kasım 2026): 2026 yazı eğilimleri ve “yapay zekâ varsayılanı”
tartışmaları incelendi; Inter, Roboto, Arial, Space Grotesk gibi modellerin
varsayılan seçtiği yüzler ile Poppins, DM Sans, Manrope, Plus Jakarta Sans,
Satoshi, Switzer, General Sans gibi aşırı kullanılan aileler dışarıda
bırakıldı. Teknik ürünler için önerilen “mühendislik mirası taşıyan”
endüstriyel grotesk yönünde Hubot Sans seçildi: Mona Sans’ın daha geometrik,
mekanik vurgulu kardeşidir ve Google Fonts verisine göre yalnızca ~2.200
sitede kullanılır. Aynı iskeletten gelen Mona Sans metinde sakin ve okunaklı
kalır; iki aile tek bir süper aile gibi çalışır, birbiriyle çatışmaz.

Dosyalar Fontsource 5.3.0 paketlerinden alındı ve **değiştirilmeden**
sunulur (OFL ayrılmış font adları: “Hubot”, “Mona”). Eksenler: wdth 75–125,
wght 200–900. Türkçe: sitedeki 106 farklı karakterin tamamı (ÇĞİÖŞÜ çğıöşü,
’ “ ” – · ×) iki ailede ve italikte doğrulandı. Dört normal kesim önceden
yüklenir; italik yalnızca gereken sayfada iner. Arial yedeği `size-adjust`
ve `ascent/descent-override` ile ölçülere eşlenmiştir (metin kaymaz).

Türkçe işaret güvenliği: İ noktası 0,94 em yukarı, ç/ş/ğ çengelleri 0,23 em
aşağı taşar. Başlık satır maskeleri bu payı dikeyde ve yanlarda kapsar.
Her sayfa 320–1920 px aralığında satır çakışması, dikey/yatay kırpılma ve
taşma için otomatik ölçümle denetlendi; sonuç sıfır bulgu.
Logo alt satırı da Hubot Sans ana hatlarından üretilir (`tools/build-brand.py`).

## İkonlar

- WhatsApp ve telefon ikonları (sağ alttaki hızlı iletişim düğmeleri): [Phosphor Icons](https://phosphoricons.com) `@phosphor-icons/core` 2.1.1, "regular" ağırlık, MIT lisansı. SVG yolları `tools/build.mjs` içine gömülüdür.

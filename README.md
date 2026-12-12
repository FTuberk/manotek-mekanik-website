# Manotek Mekanik

“Yapının görünmeyen gücü.” yaklaşımıyla sıfırdan kurulan, on sayfalı statik
kurumsal site. Önceki arayüzün şablonları, CSS'i ve JavaScript'i kaldırılmıştır.
Şirket bilgileri, uzmanlık içerikleri, sektör açıklamaları, hukuki metinler,
resmî logo ve lisanslı fotoğraf varlıkları korunmuştur.

Vite 7, saf JavaScript, GSAP ScrollTrigger ve Three.js kullanılır.

## Çalıştırma

```sh
npm install
npm run dev       # http://127.0.0.1:5180/
npm run generate  # On HTML sayfasını üretir
npm run build     # Üretim çıktısı: dist/
npm run preview -- --port 5181
```

## Yeni tasarım

Konsept: **görünmeyeni görünür kılmak.** Ana sayfa, kaydırdıkça röntgen gibi
şeffaflaşan özgün bir 3B yapı kesitiyle açılır. İklimlendirme, havalandırma,
mekanik tesisat ve enerji/PV sistemleri sırayla canlanır; kanallarda hava,
borularda su, kablolarda enerji akar. Ardından kaydırmayla boyanan manifesto,
hıza duyarlı sistem şeridi, sabitlenen yatay sektör galerisi, dolan süreç
hattı ve kaydırmayla çizilen logo simgeli kapanış gelir.

Bütün sitede: ilk ziyarette logo açılışı, Lenis yumuşak kaydırma, satır
satır açılan başlıklar, çerçeveden açılan fotoğraflar, aşağı kaydırınca
gizlenen başlık ve sayfalar arası View Transitions geçişi. İmlece bağlı efekt
yoktur. Bağlantılarda ok yerine “düğüm” simgesi (bir vanaya bağlanan boru)
kullanılır; üzerine gelince boru uzar, vana dolar.
Başlıklarda Hubot Sans, metinde Mona Sans (GitHub × Degarism süper ailesi);
sıcak fildişi zemin, gece laciverti metin ve çelik mavisi vurgular. Header,
ON.energy'den (landing.love) esinlenen karo düzenidir: eşit panolar ve aynı
panonun altında karo karo açılan alt menüler.

Referanslar ve seçim gerekçeleri: [design/DESIGN_RESEARCH.md](design/DESIGN_RESEARCH.md).
Doğrulama kaydı: [design/QA.md](design/QA.md).
Varlık ve font kaynakları: [ASSET_SOURCES.md](ASSET_SOURCES.md).
Fotoğraf yerleşim kararları: [design/IMAGE_PLAN.md](design/IMAGE_PLAN.md).

## Kaynaklar

| Alan | Kaynak |
| --- | --- |
| Tüm sayfaların yeni HTML şablonları, metadata, menü ve alt bilgi | `tools/build.mjs` |
| Tüm görünüm ve duyarlı düzenler | `src/site.css` |
| Menü, form, kaydırma ve hareketler | `src/app.js` |
| Özgün prosedürel 3B yapı kesiti ve sistemler | `src/scene.js` |
| Şirket bilgileri ve gönderim adresi | `src/data/company.js` |
| Uzmanlık ve sektör verileri | `src/data/services.js`, `sectors.js` |
| Korunan şirket anlatısı, sektör açıklamaları ve hukuki metinler | `src/content/` |
| Duyarlı fotoğraf boyutları | `tools/image-manifest.json` |
| Fotoğraf ayarı, kadrajlar ve paylaşım görselleri | `tools/prepare-images.py` |
| Röntgen anlatısı bölüm sınırları | `src/chapters.js` |
| Logo, simge ve favicon üretimi | `tools/build-brand.py` |

Kökteki HTML dosyaları üretilir. Kalıcı değişiklikleri yukarıdaki kaynaklarda
yapıp `npm run generate` veya `npm run build` çalıştırın.

## Sahne ve erişilebilirlik

3B sahne yalnızca ana sayfada dinamik olarak yüklenir. WebGL çalışmazsa
HTML içindeki özgün SVG türbin görünür. Sahne duraklatılabilir; ekran dışına
çıktığında veya sekme gizlendiğinde sürekli çizim durur. Piksel yoğunluğu
mobilde sınırlanır. Azaltılmış hareket tercihinde dönme, sabitleme ve
kaydırma koreografisi devreden çıkar.

Tam ekran menü yerel `dialog` kullanır; Tab/Shift+Tab odağı menü içinde döner,
Escape kapatır, odak açma düğmesine döner. Sektör sekmeleri ok tuşları,
Home ve End ile çalışır. Her sayfada tek h1, içeriğe geç bağlantısı ve
klavye odağı bulunur. Uzmanlık ayrıntıları yerel `details` öğeleridir.

## İletişim ve yayın

Gerçek form teslimatı için `.env.example` içindeki
`VITE_CONTACT_FORM_ENDPOINT` tanımlanıp yeniden derlenmelidir. Boşken form alanları ve gönderim düğmesi devre dışıdır; ziyaretçiye formun
kullanılamadığı baştan bildirilir. Yapılandırılmış formda alan doğrulaması,
gönderim durumu ve 15 saniyelik zaman aşımı yönetimi bulunur.
Bu çalışmada gerçek mesaj gönderilmemiştir.

Adres: Halkapınar Mh. 1202/1 Sk. No:69/508, Konak / İzmir.
Telefon, e-posta, proje, müşteri veya başarı istatistiği uydurulmaz.
Canonical ve sitemap alan adı `company.siteUrl` değerinden türetilir.
`dist/` statik sunucuya verilebilir; 404 yanıtı `404.html` için sunucuda
ayarlanmalıdır. Bu çalışma yerel dosyalarda tamamlanmıştır.

Fontlar Hubot Sans (başlık) ve Mona Sans (metin); ikisi de SIL OFL 1.1
lisanslıdır, değiştirilmeden yerelden sunulur. Logo ve favicon
`python3 tools/build-brand.py` ile üretilir. Ayrıntılar:
[ASSET_SOURCES.md](ASSET_SOURCES.md).

Son sadeleştirmede dekoratif üst etiketler, 01/02 numaraları, tekrar eden
sloganlar ve küçük etiket kümeleri kaldırıldı. Masaüstü header'ında üç
ana bağlantı ve tek iletişim çağrısı var; menü düğmesi mobilde görünür.
Kaydırmada header fildişi zeminde sabitlenir. İletişim sayfasında şirket adres kartı,
mevcut Manotek Mekanik işletme kaydını gösteren Google Maps haritası ve yol tarifi bağlantısı bulunur.
Harita ve yönlendirme adresleri `src/data/company.js` üzerinden yönetilir.

Tasarım ve geliştirme: Soverra.

Metin revizyonu ve son düzeltmeler: [design/CONTENT_REVIEW.md](design/CONTENT_REVIEW.md).

## Canlı yayın (Coolify)

Üretim: https://manotekmekanik.com. Hostinger VPS üzerinde Coolify + `Dockerfile`
(node derleme → nginx). Adım adım kurulum, DNS ve müşteriden beklenen bilgiler:
[CANLIYA-ALMA.md](CANLIYA-ALMA.md).

## Netlify yayını (müşteri önizlemesi)

Canlı önizleme: https://manotek-mekanik.netlify.app — Netlify projesi
`manotek-mekanik`. Bu klasör projeye bağlıdır (`.netlify/`, git dışı).
Önizleme arama motorlarına kapalıdır (`netlify.toml` → `X-Robots-Tag:
noindex`); gerçek alan adıyla yayına alırken o başlığı kaldırın.

Güncellemek için:

```sh
SITE_URL=https://manotek-mekanik.netlify.app npm run build
npx netlify-cli deploy --prod --dir dist --no-build
```

`SITE_URL`, canonical ve paylaşım görseli adreslerini belirler; Netlify'ın
kendi derlemesinde `URL` otomatik kullanılır. Ücretsiz planda Netlify sağ alta
“Powered by Netlify” rozeti ekler; kaldırmak ücretli plan gerektirir.

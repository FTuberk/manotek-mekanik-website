# Canlıya alma rehberi — manotekmekanik.com

Hedef: Hostinger KVM 2 sunucusu üzerinde Coolify, kaynak kod müşterinin GitHub hesabında, alan adı GoDaddy'de.

Site statik bir sitedir. Dockerfile önce `npm run build` ile siteyi üretir, sonra nginx ile 80 numaralı porttan sunar. Coolify'ın kendi proxy'si (Traefik) HTTPS sertifikasını Let's Encrypt üzerinden otomatik alır.

## 1. Canlıya almadan önce müşteriden gelmesi gerekenler

| Bilgi | Nerede kullanılıyor | Durum |
| --- | --- | --- |
| Kurumsal e-posta | İletişim sayfası, alt bilgi, KVKK başvuru kanalı | Tamam: info@manotekmekanik.com |
| Telefon | İletişim, alt bilgi, WhatsApp/arama düğmeleri, JSON-LD | Tamam: +90 545 502 40 20 |
| Ticari unvan (ör. "Manotek Mekanik Müh. İnş. San. Tic. Ltd. Şti.") | KVKK metinlerinde veri sorumlusu | **Eksik** |
| KVKK başvuru kanalı | KVKK aydınlatma metni, "Başvuru" bölümü | Tamam: posta adresi + info@ |
| İletişim formu servisi | FormSubmit → info@ (`company.js`) | Tamam; ilk gönderimde info@ adresine gelen **etkinleştirme e-postası onaylanmalı** |
| Çalışma saatleri, LinkedIn, posta kodu | İletişim ve JSON-LD | İsteğe bağlı |

Bu bilgiler `src/data/company.js` ve `src/content/legal.json` dosyalarına girilir. Sonra `npm run build` çalıştırılır.

İletişim formu için kolay seçenekler Formspree, Basin ve Web3Forms'tur. Servisin verdiği adres Coolify'da build değişkeni olarak girilir. Form verisi yurt dışı bir sunucuya gideceği için KVKK metnine bu aktarım eklenmelidir.

## 2. GitHub

1. Müşterinin hesabında **özel (private)** bir depo açılır, örneğin `manotek-web`.
2. Bu klasör o depoya gönderilir:
   ```bash
   git add -A && git commit -m "Canlıya hazırlık"
   git remote add origin https://github.com/<hesap>/manotek-web.git
   git push -u origin main
   ```
3. Coolify'da: **Sources → GitHub App** ile müşterinin hesabı bağlanır ve yalnızca bu depoya erişim verilir. Böylece her `push` işleminden sonra site otomatik olarak yeniden yayınlanır.

## 3. Coolify

1. **Projects → New → Resource → Private Repository (GitHub App)** → depo ve `main` dalı seçilir.
2. **Build Pack:** `Dockerfile` (kök dizindeki `Dockerfile`).
3. **Ports Exposes:** `80`
4. **Domains:** `https://manotekmekanik.com,https://www.manotekmekanik.com`
5. **Direction / Redirect:** "Redirect to non-www" seçilir. Birincil adres www olmayan adrestir; kanonik bağlantılar ve site haritası buna göre üretildi.
6. **Environment Variables**, ikisi de *Build Variable* olarak işaretlenir:
   - `SITE_URL=https://manotekmekanik.com`
   - `VITE_CONTACT_FORM_ENDPOINT=<form servisi adresi>`: servis seçilince eklenir.
7. **Deploy.** Sağlık kontrolü Dockerfile'da tanımlıdır. Container "healthy" durumuna geçince yayın tamamlanmış olur.

## 4. GoDaddy DNS

**Alan adı → DNS → DNS Kayıtları:**

| Tür | Ad | Değer | TTL |
| --- | --- | --- | --- |
| A | `@` | Hostinger VPS IPv4 adresi | 600 |
| CNAME | `www` | `manotekmekanik.com` | 600 |
| AAAA | `@` | VPS IPv6 adresi (yalnızca sunucuda IPv6 etkinse) | 600 |

- GoDaddy'nin varsayılan **"Parked"** A kaydı ve varsa **Yönlendirme (Forwarding)** silinir. Silinmezse sertifika alınamaz.
- **MX, TXT (SPF/DKIM) kayıtlarına dokunulmaz.** Müşterinin e-postası bu kayıtlara bağlıdır.
- DNS yayıldıktan sonra Coolify'da yeniden Deploy edilir. Bu genellikle birkaç dakika, en fazla birkaç saat sürer; durumu `dig manotekmekanik.com +short` ile kontrol edebilirsiniz. Sertifika bu adımda alınır.
- Hostinger panelinde VPS güvenlik duvarı varsa 80 ve 443 portları açık olmalıdır.

## 5. Yayından sonra

- [ ] `https://manotekmekanik.com` açılıyor, kilit simgesi var; `http://` ve `www` adresleri www'suz HTTPS adresine yönleniyor.
- [ ] Tüm sayfalar ve `https://manotekmekanik.com/olmayan-sayfa` (404 sayfası) kontrol edilir.
- [ ] Yanıt başlıklarında `noindex` **yok**. Bu başlık yalnızca Netlify önizlemesinde bulunur.
- [ ] Google Search Console'a alan adı eklenir (DNS TXT ile doğrulanır) ve `sitemap.xml` gönderilir.
- [ ] Google İşletme Profili'ndeki web sitesi adresi güncellenir.
- [ ] Netlify önizlemesi (manotek-mekanik.netlify.app) kapatılır veya önizleme olarak bırakılır. Önizleme arama motorlarına kapalıdır.
- [ ] HSTS başlığı açıktır (1 yıl). Alan adının HTTPS'siz kullanılması planlanmıyorsa böyle kalmalıdır.

## Teknik notlar

- Önbellek: `/assets/` ve `/fonts/` 1 yıl (değişmez dosya adları), `/images/` 30 gün, HTML her istekte doğrulanır. Yeni bir yayın anında görünür.
- Temiz adresler çalışır: `/kurumsal` ve `/kurumsal.html` aynı sayfayı açar.
- Yerelde test etmek için:
  ```bash
  docker build -t manotek-web . && docker run --rm -p 8088:80 manotek-web
  ```

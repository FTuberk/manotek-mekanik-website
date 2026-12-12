/**
 * Manotek Mekanik — merkezî şirket bilgileri
 * ---------------------------------------------------------------------------
 * Sitedeki tüm iletişim bilgileri YALNIZCA bu dosyadan okunur.
 * Bir alan boş bırakıldığında arayüz onu göstermez; iletişim sayfasında
 * "eklenecek" durumu olarak işaretlenir. Asla örnek/temsilî veri yazmayın.
 *
 * TODO (Manotek): aşağıdaki boş alanları gerçek bilgilerle doldurun.
 */
// Google Maps'teki mevcut Manotek Mekanik işletme kaydı; 24 Ekim 2026'da doğrulandı.
// Adres araması yerine işletmenin kendi kimliği ve resmi gömme kodu kullanılır.
const googleBusiness = {
  "featureId": "0x14bbd93bbf19f201:0xf161c1d57e22c4ce",
  "mapUrl": "https://www.google.com/maps?cid=17393396358569968846",
  "directionsUrl": "https://www.google.com/maps/dir//Manotek+Mekanik,+Halkap%C4%B1nar+Mh.+1202%2F1+Sk.+%C4%B0n%C5%9Faat%C3%A7%C4%B1lar+%C4%B0%C5%9F+Han%C4%B1,+No:69%2F508,+35170+Konak%2F%C4%B0zmir/@38.4275469,27.1689653,17z/data=!4m16!1m7!3m6!1s0x14bbd93bbf19f201:0xf161c1d57e22c4ce!2sManotek+Mekanik!8m2!3d38.4275469!4d27.1689653!16s%2Fg%2F11tg0j8wsh!4m7!1m0!1m5!1m1!1s0x14bbd93bbf19f201:0xf161c1d57e22c4ce!2m2!1d27.1689653!2d38.4275469",
  "embedUrl": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3125.6026409540523!2d27.168965300000004!3d38.427546899999996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14bbd93bbf19f201%3A0xf161c1d57e22c4ce!2sManotek%20Mekanik!5e0!3m2!1str!2str!4v1792866561538!5m2!1str!2str"
};

export const company = {
  name: 'Manotek Mekanik',
  legalName: '',              // TODO: ticaret unvanı (ör. "... Mühendislik San. ve Tic. Ltd. Şti.")
  location: 'İzmir, Türkiye',
  city: 'İzmir',
  country: 'TR',

  // --- İletişim ------------------------------------------------------------
  email: '',                  // TODO: kurumsal e-posta adresi eklenince yazın
  addressLines: ['Halkapınar Mh. 1202/1 Sk. No:69/508', 'Konak / İzmir'],
  district: 'Konak',
  postalCode: '',
  /** Aynı Google işletme kaydını açan harita ve yol tarifi bağlantıları. */
  mapUrl: googleBusiness.mapUrl,
  mapDirectionsUrl: googleBusiness.directionsUrl,
  mapEmbedUrl: googleBusiness.embedUrl,
  workingHours: '',           // TODO: "Pazartesi – Cuma · 08:30 – 18:00"

  // --- Dijital -------------------------------------------------------------
  website: '',                // TODO: "https://www.manotek.com.tr"
  linkedin: '',               // TODO: LinkedIn şirket sayfası
  instagram: '',

  /**
   * İletişim formunun POST adresi.
   * Boşken form görünür ve doğrulama çalışır ancak başarı yanılsaması üretmez.
   * VITE_CONTACT_FORM_ENDPOINT tanımlandığında arayüzü değiştirmeden fetch ile
   * devreye girer.
   */
  contactFormEndpoint: import.meta.env?.VITE_CONTACT_FORM_ENDPOINT || '',

  // --- Site ----------------------------------------------------------------
  // Birincil adres: www olmayan alan adı. www.manotekmekanik.com buraya 301 ile yönlenir.
  siteUrl: 'https://manotekmekanik.com',
  founded: '',                // TODO: yalnızca belgelenebiliyorsa doldurun

  /**
   * Geliştirici künyesi.
   * Alt bilgide "Tasarım ve geliştirme: Soverra" olarak görünür; yalnızca
   * marka adı bağlantıdır. `url` boş bırakılırsa düz metne döner.
   */
  credit: { label: 'Soverra', url: 'https://soverra.studio' },

  /**
   * Hukuki metinlerin son güncellenme tarihi (YYYY-AA-GG).
   * Metinler hukuk danışmanınızca gözden geçirildiğinde bu tarihi güncelleyin.
   */
  legalUpdated: '2026-09-17'
};

/** Adresin tek satırlık hâli. */
export const addressText = () => (company.addressLines || []).join(', ');

/** Doldurulmuş bir alan var mı? */
export const has = (key) => {
  if (key === 'address') return (company.addressLines || []).length > 0;
  return typeof company[key] === 'string' && company[key].trim() !== '';
};

/** Öznitelik içinde güvenli URL: ham `&` geçerli HTML değildir. */
export const attrUrl = (v = '') => String(v).replace(/&/g, '&amp;');

export const nav = [
  { label: 'Ana Sayfa',    href: 'index.html',       tag: 'Giriş' },
  { label: 'Kurumsal',     href: 'kurumsal.html',    tag: 'Manotek' },
  { label: 'Uzmanlıklar',  href: 'uzmanliklar.html', tag: 'Disiplinler' },
  { label: 'Projeler',     href: 'projeler.html',    tag: 'Arşiv' },
  { label: 'Sektörler',    href: 'sektorler.html',   tag: 'Uygulama alanları' },
  { label: 'İletişim',     href: 'iletisim.html',    tag: 'Bize ulaşın' }
];

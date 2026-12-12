/** Manotek Mekanik — doğrulanmış hizmet alanları ve teknik kapsamlar. */
export const services = [
  {
    id: "hvac",
    title: "İklimlendirme Sistemleri",
    meta: "Isıtma · Soğutma · İklimlendirme",
    lede: "Isıtma ve soğutmayı; konfor, kapasite ve yıllık enerji tüketimini birlikte gözeterek tasarlıyoruz.",
    short:
      "Isı kazancı ve kaybı hesaplarını yapının kullanım senaryosu, iç yükleri ve işletme saatleri üzerinden yapıyoruz. Merkezî, yarı merkezî ve VRF çözümleri arasındaki seçimi ilk yatırım, kısmi yük verimi ve bakım kolaylığını birlikte tartarak veriyor; dağıtım ve kontrol stratejisini sistemin ayrılmaz bir parçası olarak kurguluyoruz.",
    image: "exp-hvac",
    alt: "Cam cepheli bir yapının önünde yalıtımlı hava kanalları, klima santralleri ve çatı üniteleri",
    tags: [
      "Soğutma grupları",
      "Klima santralleri",
      "VRF",
      "Isı pompası",
      "Fan coil",
    ],
    groups: [
      {
        title: "Sistem tasarımı",
        items: [
          "Isı kazancı ve ısı kaybı hesapları",
          "Merkezî ve yarı merkezî sistem seçimi",
          "Soğutma grubu, kazan dairesi ve ısı merkezi tasarımı",
          "Isı pompası ve VRF uygulamaları",
        ],
      },
      {
        title: "Dağıtım ve kontrol",
        items: [
          "Klima santrali, fan coil ve terminal ünite seçimi",
          "Hidronik dengeleme ve pompa seçimi",
          "Isı geri kazanım entegrasyonu",
          "Bina otomasyonu ve mahal bazlı kontrol senaryoları",
        ],
      },
    ],
  },
  {
    id: "havalandirma",
    title: "Havalandırma Sistemleri",
    meta: "Hava debisi · Basınçlandırma · Egzoz",
    lede: "Taze hava, egzoz ve basınçlandırma sistemlerini iç hava kalitesi, enerji ve can güvenliği hedefleriyle tasarlıyoruz.",
    short:
      "Her mahal için taze hava ve egzoz debilerini kullanım yoğunluğuna göre belirliyoruz. Kanal güzergâhlarını mimari kurguyla birlikte çözüyor; basınç kaybını, ses seviyesini, hava dağılım kalitesini ve bakım erişimini tasarımın temel ölçütleri arasında tutuyoruz.",
    image: "exp-ventilation",
    alt: "Paslanmaz çelik bir hava kanalı üzerindeki yuvarlak panjurlu menfez",
    tags: ["Kanal tasarımı", "Basınçlandırma", "Egzoz", "Isı geri kazanım"],
    groups: [
      {
        title: "Tasarım",
        items: [
          "Mahal bazında taze hava ve egzoz debileri",
          "Kanal güzergâhı ve kesit boyutlandırması",
          "Basınç kaybı ve ses seviyesi denetimi",
          "Menfez ve difüzör seçimi",
        ],
      },
      {
        title: "Özel hacimler",
        items: [
          "Otopark egzozu ve jet fan sistemleri",
          "Kaçış yolu ve merdiven basınçlandırması",
          "Mutfak ve proses egzozu",
          "Duman tahliye sistemleriyle entegrasyon",
        ],
      },
    ],
  },
  {
    id: "mekanik-tesisat",
    title: "Mekanik Tesisat",
    meta: "Sıhhi tesisat · Yangın · Proses",
    lede: "Temiz su, atık su, yangın ve proses hatlarını güvenli, erişilebilir ve uzun ömürlü olacak biçimde projelendirip uyguluyoruz.",
    short:
      "Hat kapasitelerini eş zamanlı kullanım ve basınç gereksinimlerine göre hesaplıyoruz. Şaft kurgusunu, askı ve genleşme detaylarını, yalıtımı ve test prosedürlerini proje kapsamında tanımlıyor; yangın ve basınçlı hatlarda güvenliği, bakım kolaylığını ve işletme sürekliliğini birlikte gözetiyoruz.",
    image: "exp-mechanical",
    alt: "Tuğla duvar önünde volanlı vanalar, flanşlı bağlantılar ve manometreyle bir boru tesisatı",
    tags: [
      "Sıhhi tesisat",
      "Yangın söndürme",
      "Şaft kurgusu",
      "Pompa grupları",
    ],
    groups: [
      {
        title: "Tesisat sistemleri",
        items: [
          "Temiz su, sıcak su ve resirkülasyon",
          "Pis su, yağmur suyu ve drenaj",
          "Yangın söndürme ve hidrant hatları",
          "Proses ve basınçlı hava hatları",
        ],
      },
      {
        title: "Uygulama",
        items: [
          "Şaft ve güzergâh koordinasyonu",
          "Askı, sabitleme ve genleşme detayları",
          "Pompa grubu ve hidrofor seçimi",
          "Yalıtım, basınç testi ve devreye alma prosedürleri",
        ],
      },
    ],
  },
  {
    id: "enerji",
    title: "Enerji ve PV Sistemleri",
    meta: "Güneş enerjisi · Verimlilik",
    lede: "Güneş enerjisi üretimini ve verimlilik fırsatlarını yapının gerçek tüketim profiliyle eşleştiriyoruz.",
    short:
      "Fotovoltaik sistemleri çatı ve arazi yerleşimi, gölgelenme ve üretim simülasyonu üzerinden değerlendiriyoruz. Üretimi mekanik sistemlerin tüketim profiliyle eşleştiriyor; ısı geri kazanımı ve kontrol iyileştirmeleriyle toplam enerji yükünü azaltacak uygulanabilir bir yol haritası çıkarıyoruz.",
    image: "exp-energy",
    alt: "Bir çatıyı kaplayan fotovoltaik panel dizileri ve aralarındaki ışıklıklar, yukarıdan görünüm",
    tags: ["Çatı PV", "Tüketim analizi", "Isı geri kazanım", "Verimlilik"],
    groups: [
      {
        title: "Üretim",
        items: [
          "Çatı ve arazi PV yerleşimi",
          "Gölgelenme ve üretim simülasyonu",
          "Taşıyıcı ve montaj detayları",
          "Şebeke bağlantısı koordinasyonu",
        ],
      },
      {
        title: "Tüketim ve verimlilik",
        items: [
          "Yük profili ve tüketim analizi",
          "Üretimin mekanik sistem tüketimiyle eşleştirilmesi",
          "Isı geri kazanım fırsatları",
          "İzleme ve raporlama altyapısı",
        ],
      },
    ],
  },
];

export const getService = (id) => services.find((service) => service.id === id);

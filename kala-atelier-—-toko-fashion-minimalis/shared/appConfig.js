/**
 * Konfigurasi Bisnis Terpusat (White-Label Configuration)
 *
 * Palet Warna Brand: Deep Heritage Forest Green (#16362E), Warm Parchment (#FAF7F2),
 * Burnished Terracotta (#B94A27), Sage Mist (#E6EDE9), Warm Sand (#F1E8DC), & Brass (#C79A4B).
 */

export const APP_CONFIG = {
  brandName: "KALA ATELIER",
  brandMonogram: "KA",
  businessType: "Toko Fashion Kontemporer & Ready-to-Wear",
  category: "Modern Heritage Tailored Wear",
  tagline: "Warna Alami, Potongan Modern, Nyaman Seharian",
  description:
    "Kala Atelier merancang pakaian esensial berpotongan rapi dalam palet warna alam yang hidup—dari hijau hutan, biru slate, hingga camel hangat—menggunakan serat alami pilihan.",
  targetAudience:
    "Pria dan wanita usia 22–42 tahun yang menyukai busana rapi, ekspresif, dan nyaman dipakai dari kantor hingga akhir pekan.",
  priceRange: "Rp345.000 – Rp1.490.000",
  visualStyle: "MODERN HERITAGE",
  foundedYear: 2024,
  originCity: "Jakarta Selatan",

  themeColor: {
    primary: "#16362E",
    secondary: "#FFFFFF",
    accent: "#B94A27",
    brass: "#C79A4B",
    background: "#FAF7F2",
    surface: "#F1E8DC",
    sageSurface: "#E6EDE9",
    text: "#15221E",
    mutedText: "#4A5954",
  },

  contact: {
    whatsapp: "6281234567890",
    whatsappDisplay: "+62 812-3456-7890",
    email: "halo@kalaatelier.example",
    address: "Jl. Kemang Raya No. 48, Jakarta Selatan 12730, Indonesia",
    operatingHours: "Senin – Sabtu, 10.00 – 19.00 WIB",
    instagram: "https://instagram.com/kalaatelier.id",
    instagramHandle: "@kalaatelier.id",
  },

  announcement: {
    enabled: true,
    text: "Koleksi Baru Botanical & Heritage Telah Hadir · Pilih warna pada kartu untuk melihat foto sesuai warna",
  },

  hero: {
    eyebrow: "Koleksi Musim Ini · Heritage Color Edit",
    headline: "Rapi dalam potongan,",
    headlineItalic: "hidup dalam warna.",
    subheadline:
      "Perpaduan hijau hutan, biru slate, terakota lembut, dan camel hangat di atas material linen murni, katun sutra, serta wol ringan.",
    primaryCta: "Belanja Koleksi",
    secondaryCta: "Lihat Lookbook",
    image: "/src/assets/images/hero_editorial_forest_1798603412098.jpg",
    imageAlt:
      "Model mengenakan blazer linen hijau hutan dan celana panjang camel di galeri arsitektural Kala Atelier",
  },

  valueHighlights: [
    "Material Serat Alami Pilihan",
    "Foto Sesuai Pilihan Warna",
    "Panduan Ukuran Akurat (cm)",
    "Pesan Cepat via WhatsApp",
  ],

  shopTheLook: {
    eyebrow: "Inspirasi Padu Padan",
    title: "Tampilan Pilihan Minggu Ini",
    description:
      "Padukan atasan bernuansa dingin dengan bawahan hangat agar tampilan kerja terlihat lebih berkarakter tanpa terasa berlebihan. Klik produk di samping untuk langsung memilih warna dan ukuran.",
    image: "/src/assets/images/hero_editorial_forest_1798603412098.jpg",
    imageAlt: "Padu padan blazer hijau hutan dan celana camel",
    productIds: ["ka-blazer-01", "ka-shirt-02", "ka-pants-03"],
  },

  promoBanner: {
    enabled: true,
    kicker: "Kurasi Warna Musiman",
    title: "Eksplorasi Warna di Luar Hitam & Putih",
    description:
      "Setiap produk dilengkapi pilihan warna nyata yang langsung berubah saat Anda mengklik swatch. Temukan nuansa yang paling mencerminkan karakter Anda.",
    ctaLabel: "Lihat Kategori Outerwear",
    targetCategory: "Outerwear",
  },

  categories: [
    "Semua",
    "New Arrivals",
    "Best Sellers",
    "Outerwear",
    "Shirts",
    "Pants",
    "Knitwear",
    "Essentials",
  ],

  categoryShowcase: [
    {
      name: "Outerwear",
      subtitle: "Blazer linen camel & trench hijau zaitun",
      image: "/src/assets/images/prod_trench_olive_1798603413137.jpg",
    },
    {
      name: "Shirts",
      subtitle: "Kemeja katun sutra biru slate & gading",
      image: "/src/assets/images/prod_shirt_cobalt_1798603412945.jpg",
    },
    {
      name: "Pants",
      subtitle: "Celana lipit espresso & taupe hangat",
      image: "/src/assets/images/prod_trouser_espresso_1798603412017.jpg",
    },
    {
      name: "Knitwear",
      subtitle: "Rajutan rib merino sage & arang",
      image: "/src/assets/images/prod_cardigan_sage_1798603413535.jpg",
    },
  ],

  /**
   * Katalog Produk Lengkap (8 Produk Awal)
   * Setiap warna pada produk foto memiliki URL `image` asli sendiri sehingga
   * saat user mengklik swatch warna, foto baju langsung berubah sesuai warna!
   */
  products: [
    {
      id: "ka-blazer-01",
      sku: "KA-OUT-001",
      name: "Sora Relaxed Linen Blazer",
      category: "Outerwear",
      collections: ["New Arrivals", "Best Sellers", "Outerwear"],
      price: 1290000,
      compareAtPrice: 1490000,
      label: "Best Seller",
      isNew: true,
      isBestSeller: true,
      popularity: 98,
      createdAt: "2026-12-10",
      description:
        "Blazer satu baris berpotongan relaks dengan bantalan bahu tipis sehingga tetap rapi tanpa terasa kaku. Dirancang menggunakan tenunan linen murni yang sejuk untuk aktivitas dalam dan luar ruangan.",
      material: "100% Linen Tenun Berat Menengah (210 gsm), kancing tanduk matte",
      care: "Dry clean atau cuci tangan dingin terpisah. Setrika suhu sedang dari bagian dalam.",
      sizeGuideType: "tops",
      image: "/src/assets/images/prod_blazer_camel_1798603412510.jpg",
      gallery: [
        {
          src: "/src/assets/images/prod_blazer_camel_1798603412510.jpg",
          alt: "Sora Relaxed Linen Blazer warna Warm Camel",
          focalPoint: "center top",
          scale: 1,
        },
        {
          src: "/src/assets/images/prod_linen_blazer_1798602802886.jpg",
          alt: "Sora Relaxed Linen Blazer warna Obsidian Charcoal",
          focalPoint: "center top",
          scale: 1,
        },
        {
          src: "/src/assets/images/hero_editorial_forest_1798603412098.jpg",
          alt: "Padu padan blazer linen di galeri arsitektural Kala Atelier",
          focalPoint: "right center",
          scale: 1.05,
        },
      ],
      colors: [
        {
          name: "Warm Camel",
          hex: "#B57E4C",
          image: "/src/assets/images/prod_blazer_camel_1798603412510.jpg",
        },
        {
          name: "Obsidian Charcoal",
          hex: "#2A2B2A",
          image: "/src/assets/images/prod_linen_blazer_1798602802886.jpg",
        },
      ],
      sizes: ["S", "M", "L", "XL"],
      variants: [
        { color: "Warm Camel", size: "S", stock: 4 },
        { color: "Warm Camel", size: "M", stock: 6 },
        { color: "Warm Camel", size: "L", stock: 2 },
        { color: "Warm Camel", size: "XL", stock: 1 },
        { color: "Obsidian Charcoal", size: "S", stock: 5 },
        { color: "Obsidian Charcoal", size: "M", stock: 8 },
        { color: "Obsidian Charcoal", size: "L", stock: 3 },
        { color: "Obsidian Charcoal", size: "XL", stock: 0 },
      ],
    },
    {
      id: "ka-shirt-02",
      sku: "KA-SHR-002",
      name: "Nira Silk-Cotton Shirt",
      category: "Shirts",
      collections: ["New Arrivals", "Best Sellers", "Shirts"],
      price: 685000,
      compareAtPrice: null,
      label: "New Arrival",
      isNew: true,
      isBestSeller: true,
      popularity: 94,
      createdAt: "2026-12-18",
      description:
        "Kemeja lengan panjang berpotongan longgar dengan jatuhnya kain yang mengalir halus. Kerah terstruktur dan kancing mother-of-pearl menjadikannya serasi dipadukan dengan celana tailored maupun denim.",
      material: "70% Katun Mesir, 30% Sutra Mulberry (130 gsm)",
      care: "Cuci tangan dengan deterjen lembut berair dingin. Jemur teduh di gantungan berlapis.",
      sizeGuideType: "tops",
      image: "/src/assets/images/prod_shirt_cobalt_1798603412945.jpg",
      gallery: [
        {
          src: "/src/assets/images/prod_shirt_cobalt_1798603412945.jpg",
          alt: "Nira Silk-Cotton Shirt warna Slate Cobalt",
          focalPoint: "center top",
          scale: 1,
        },
        {
          src: "/src/assets/images/prod_silk_shirt_1798602803254.jpg",
          alt: "Nira Silk-Cotton Shirt warna Alabaster Ivory",
          focalPoint: "center top",
          scale: 1,
        },
      ],
      colors: [
        {
          name: "Slate Cobalt",
          hex: "#52708B",
          image: "/src/assets/images/prod_shirt_cobalt_1798603412945.jpg",
        },
        {
          name: "Alabaster Ivory",
          hex: "#F0ECE2",
          image: "/src/assets/images/prod_silk_shirt_1798602803254.jpg",
        },
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      variants: [
        { color: "Slate Cobalt", size: "XS", stock: 0 },
        { color: "Slate Cobalt", size: "S", stock: 5 },
        { color: "Slate Cobalt", size: "M", stock: 4 },
        { color: "Slate Cobalt", size: "L", stock: 2 },
        { color: "Slate Cobalt", size: "XL", stock: 0 },
        { color: "Alabaster Ivory", size: "XS", stock: 3 },
        { color: "Alabaster Ivory", size: "S", stock: 7 },
        { color: "Alabaster Ivory", size: "M", stock: 9 },
        { color: "Alabaster Ivory", size: "L", stock: 4 },
        { color: "Alabaster Ivory", size: "XL", stock: 2 },
      ],
    },
    {
      id: "ka-pants-03",
      sku: "KA-PNT-003",
      name: "Dara Double-Pleated Trousers",
      category: "Pants",
      collections: ["Best Sellers", "Pants"],
      price: 790000,
      compareAtPrice: 890000,
      label: "Sale",
      isNew: false,
      isBestSeller: true,
      popularity: 92,
      createdAt: "2026-11-28",
      description:
        "Celana panjang berpinggang tinggi dengan dua lipatan depan yang memberi ruang gerak leluasa dan siluet kaki jenjang. Pinggang bagian belakang dilengkapi jahitan rapi tanpa kerutan mencolok.",
      material: "65% Wol Halus Ringan, 32% Viscose, 3% Elastane",
      care: "Disarankan dry clean atau setrika uap rendah agar lipatan tengah tetap tajam.",
      sizeGuideType: "bottoms",
      image: "/src/assets/images/prod_trouser_espresso_1798603412017.jpg",
      gallery: [
        {
          src: "/src/assets/images/prod_trouser_espresso_1798603412017.jpg",
          alt: "Dara Double-Pleated Trousers warna Deep Espresso",
          focalPoint: "center 30%",
          scale: 1,
        },
        {
          src: "/src/assets/images/prod_pleated_trouser_1798602803788.jpg",
          alt: "Dara Double-Pleated Trousers warna Warm Taupe",
          focalPoint: "center 30%",
          scale: 1,
        },
      ],
      colors: [
        {
          name: "Deep Espresso",
          hex: "#4B3529",
          image: "/src/assets/images/prod_trouser_espresso_1798603412017.jpg",
        },
        {
          name: "Warm Taupe",
          hex: "#9E9080",
          image: "/src/assets/images/prod_pleated_trouser_1798602803788.jpg",
        },
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      variants: [
        { color: "Deep Espresso", size: "XS", stock: 0 },
        { color: "Deep Espresso", size: "S", stock: 4 },
        { color: "Deep Espresso", size: "M", stock: 5 },
        { color: "Deep Espresso", size: "L", stock: 3 },
        { color: "Deep Espresso", size: "XL", stock: 1 },
        { color: "Warm Taupe", size: "XS", stock: 2 },
        { color: "Warm Taupe", size: "S", stock: 6 },
        { color: "Warm Taupe", size: "M", stock: 7 },
        { color: "Warm Taupe", size: "L", stock: 5 },
        { color: "Warm Taupe", size: "XL", stock: 2 },
      ],
    },
    {
      id: "ka-knit-04",
      sku: "KA-KNT-004",
      name: "Bima Ribbed Merino Cardigan",
      category: "Knitwear",
      collections: ["New Arrivals", "Knitwear"],
      price: 895000,
      compareAtPrice: null,
      label: "New Arrival",
      isNew: true,
      isBestSeller: false,
      popularity: 85,
      createdAt: "2026-12-21",
      description:
        "Kardigan rajut bertekstur rib tebal dengan saku tempel fungsional di sisi depan. Ideal digunakan sebagai luaran ruang ber-AC maupun lapisan ringan saat cuaca sejuk.",
      material: "55% Merino Wool, 45% Katun Organik Sisir",
      care: "Cuci tangan dengan air dingin, jangan diperas kuat. Keringkan mendatar di atas handuk.",
      sizeGuideType: "tops",
      image: "/src/assets/images/prod_cardigan_sage_1798603413535.jpg",
      gallery: [
        {
          src: "/src/assets/images/prod_cardigan_sage_1798603413535.jpg",
          alt: "Bima Ribbed Merino Cardigan warna Botanical Sage",
          focalPoint: "center top",
          scale: 1,
        },
        {
          src: "/src/assets/images/prod_knit_cardigan_1798602804813.jpg",
          alt: "Bima Ribbed Merino Cardigan warna Espresso Charcoal",
          focalPoint: "center top",
          scale: 1,
        },
      ],
      colors: [
        {
          name: "Botanical Sage",
          hex: "#5F6F52",
          image: "/src/assets/images/prod_cardigan_sage_1798603413535.jpg",
        },
        {
          name: "Espresso Charcoal",
          hex: "#35302D",
          image: "/src/assets/images/prod_knit_cardigan_1798602804813.jpg",
        },
      ],
      sizes: ["S", "M", "L", "XL"],
      variants: [
        { color: "Botanical Sage", size: "S", stock: 2 },
        { color: "Botanical Sage", size: "M", stock: 3 },
        { color: "Botanical Sage", size: "L", stock: 0 },
        { color: "Botanical Sage", size: "XL", stock: 0 },
        { color: "Espresso Charcoal", size: "S", stock: 4 },
        { color: "Espresso Charcoal", size: "M", stock: 6 },
        { color: "Espresso Charcoal", size: "L", stock: 4 },
        { color: "Espresso Charcoal", size: "XL", stock: 2 },
      ],
    },
    {
      id: "ka-coat-05",
      sku: "KA-OUT-005",
      name: "Tala Belted Twill Trench Coat",
      category: "Outerwear",
      collections: ["New Arrivals", "Outerwear"],
      price: 1490000,
      compareAtPrice: null,
      label: "Limited Stock",
      isNew: true,
      isBestSeller: false,
      popularity: 90,
      createdAt: "2026-12-15",
      description:
        "Mantel trench double-breasted dengan ikat pinggang berbahan senada dan lapisan dalam breathable. Menggabungkan detail klasik yang terjaga dengan proporsi modern sepanjang lutut.",
      material: "100% Cotton Twill Padat Tahan Percikan Ringan (280 gsm)",
      care: "Disarankan dry clean untuk menjaga struktur kerah dan bentuk sabuk.",
      sizeGuideType: "tops",
      image: "/src/assets/images/prod_trench_olive_1798603413137.jpg",
      gallery: [
        {
          src: "/src/assets/images/prod_trench_olive_1798603413137.jpg",
          alt: "Tala Belted Twill Trench Coat warna Forest Olive",
          focalPoint: "center top",
          scale: 1,
        },
        {
          src: "/src/assets/images/prod_trench_coat_1798602802941.jpg",
          alt: "Tala Belted Twill Trench Coat warna Sandstone Khaki",
          focalPoint: "center top",
          scale: 1,
        },
      ],
      colors: [
        {
          name: "Forest Olive",
          hex: "#3E4A2F",
          image: "/src/assets/images/prod_trench_olive_1798603413137.jpg",
        },
        {
          name: "Sandstone Khaki",
          hex: "#A89B84",
          image: "/src/assets/images/prod_trench_coat_1798602802941.jpg",
        },
      ],
      sizes: ["S", "M", "L"],
      variants: [
        { color: "Forest Olive", size: "S", stock: 1 },
        { color: "Forest Olive", size: "M", stock: 2 },
        { color: "Forest Olive", size: "L", stock: 0 },
        { color: "Sandstone Khaki", size: "S", stock: 2 },
        { color: "Sandstone Khaki", size: "M", stock: 3 },
        { color: "Sandstone Khaki", size: "L", stock: 1 },
      ],
    },
    {
      id: "ka-tee-06",
      sku: "KA-ESS-006",
      name: "Kala Heavyweight Supima Tee",
      category: "Essentials",
      collections: ["Best Sellers", "Essentials"],
      price: 345000,
      compareAtPrice: null,
      label: "Best Seller",
      isNew: false,
      isBestSeller: true,
      popularity: 96,
      createdAt: "2026-10-20",
      description:
        "Kaos esensial kerah bulat dengan kerapatan katun 240 gsm yang tidak menerawang dan menjaga bentuk leher setelah dicuci berulang kali. Potongan boxy ringan cocok dipakai tunggal atau di bawah blazer.",
      material: "100% Katun Supima · 240 gsm",
      care: "Cuci mesin mode lembut air dingin dengan warna senada. Hindari pemutih.",
      sizeGuideType: "tops",
      image: null,
      plateStyle: "tee",
      gallery: [],
      colors: [
        { name: "Terracotta Clay", hex: "#B95A3A" },
        { name: "Forest Pine", hex: "#1F4B3F" },
        { name: "Chalk Ivory", hex: "#F2EFE9" },
      ],
      sizes: ["XS", "S", "M", "L", "XL", "XXL"],
      variants: [
        { color: "Terracotta Clay", size: "XS", stock: 6 },
        { color: "Terracotta Clay", size: "S", stock: 10 },
        { color: "Terracotta Clay", size: "M", stock: 12 },
        { color: "Terracotta Clay", size: "L", stock: 8 },
        { color: "Terracotta Clay", size: "XL", stock: 5 },
        { color: "Terracotta Clay", size: "XXL", stock: 2 },
        { color: "Forest Pine", size: "XS", stock: 4 },
        { color: "Forest Pine", size: "S", stock: 8 },
        { color: "Forest Pine", size: "M", stock: 10 },
        { color: "Forest Pine", size: "L", stock: 7 },
        { color: "Forest Pine", size: "XL", stock: 3 },
        { color: "Forest Pine", size: "XXL", stock: 0 },
        { color: "Chalk Ivory", size: "XS", stock: 3 },
        { color: "Chalk Ivory", size: "S", stock: 6 },
        { color: "Chalk Ivory", size: "M", stock: 5 },
        { color: "Chalk Ivory", size: "L", stock: 4 },
        { color: "Chalk Ivory", size: "XL", stock: 2 },
        { color: "Chalk Ivory", size: "XXL", stock: 1 },
      ],
    },
    {
      id: "ka-shirt-07",
      sku: "KA-SHR-007",
      name: "Loka Mandarin Linen Shirt",
      category: "Shirts",
      collections: ["Shirts", "Essentials"],
      price: 565000,
      compareAtPrice: 645000,
      label: "Sale",
      isNew: false,
      isBestSeller: false,
      popularity: 80,
      createdAt: "2026-11-05",
      description:
        "Kemeja kerah tegak minimalis berbahan linen-katun yang ringan dan menyerap keringat. Pilihan serbaguna untuk tampilan smart-casual maupun acara sore santai.",
      material: "60% Linen Alami · 40% Katun",
      care: "Cuci tangan atau mesin mode halus air dingin. Setrika lembap untuk hasil paling halus.",
      sizeGuideType: "tops",
      image: null,
      plateStyle: "mandarin-shirt",
      gallery: [],
      colors: [
        { name: "Slate Cobalt", hex: "#4F6F8C" },
        { name: "Warm Ochre", hex: "#C8964A" },
        { name: "Sage Mist", hex: "#7A8D7B" },
      ],
      sizes: ["S", "M", "L", "XL"],
      variants: [
        { color: "Slate Cobalt", size: "S", stock: 5 },
        { color: "Slate Cobalt", size: "M", stock: 7 },
        { color: "Slate Cobalt", size: "L", stock: 5 },
        { color: "Slate Cobalt", size: "XL", stock: 2 },
        { color: "Warm Ochre", size: "S", stock: 3 },
        { color: "Warm Ochre", size: "M", stock: 5 },
        { color: "Warm Ochre", size: "L", stock: 3 },
        { color: "Warm Ochre", size: "XL", stock: 1 },
        { color: "Sage Mist", size: "S", stock: 3 },
        { color: "Sage Mist", size: "M", stock: 4 },
        { color: "Sage Mist", size: "L", stock: 2 },
        { color: "Sage Mist", size: "XL", stock: 0 },
      ],
    },
    {
      id: "ka-pants-08",
      sku: "KA-PNT-008",
      name: "Raka Tapered Chino Pants",
      category: "Pants",
      collections: ["Pants", "Essentials"],
      price: 590000,
      compareAtPrice: null,
      label: "Limited Stock",
      isNew: false,
      isBestSeller: false,
      popularity: 82,
      createdAt: "2026-11-12",
      description:
        "Celana chino potongan meruncing lembut di mata kaki dengan sedikit kelenturan agar tetap nyaman untuk mobilitas sepanjang hari.",
      material: "97% Katun Twill · 3% Elastane",
      care: "Cuci mesin dingin terbalik. Jangan menggunakan pengering bersuhu tinggi.",
      sizeGuideType: "bottoms",
      image: null,
      plateStyle: "trouser",
      gallery: [],
      colors: [
        { name: "Deep Navy", hex: "#243547" },
        { name: "Espresso Brown", hex: "#4C372C" },
        { name: "Mineral Khaki", hex: "#A89578" },
      ],
      sizes: ["S", "M", "L", "XL", "XXL"],
      variants: [
        { color: "Deep Navy", size: "S", stock: 4 },
        { color: "Deep Navy", size: "M", stock: 6 },
        { color: "Deep Navy", size: "L", stock: 3 },
        { color: "Deep Navy", size: "XL", stock: 2 },
        { color: "Deep Navy", size: "XXL", stock: 1 },
        { color: "Espresso Brown", size: "S", stock: 3 },
        { color: "Espresso Brown", size: "M", stock: 5 },
        { color: "Espresso Brown", size: "L", stock: 2 },
        { color: "Espresso Brown", size: "XL", stock: 0 },
        { color: "Espresso Brown", size: "XXL", stock: 1 },
        { color: "Mineral Khaki", size: "S", stock: 2 },
        { color: "Mineral Khaki", size: "M", stock: 4 },
        { color: "Mineral Khaki", size: "L", stock: 2 },
        { color: "Mineral Khaki", size: "XL", stock: 1 },
        { color: "Mineral Khaki", size: "XXL", stock: 0 },
      ],
    },
  ],

  gallery: [
    {
      id: "gal-01",
      src: "/src/assets/images/prod_blazer_camel_1798603412510.jpg",
      title: "Warm Camel di Galeri",
      caption: "Tekstur linen murni bernuansa camel hangat berpadu celana navy.",
    },
    {
      id: "gal-02",
      src: "/src/assets/images/prod_shirt_cobalt_1798603412945.jpg",
      title: "Nuansa Slate Cobalt",
      caption: "Kemeja katun sutra dengan warna biru lembut yang menenangkan.",
    },
    {
      id: "gal-03",
      src: "/src/assets/images/prod_trouser_espresso_1798603412017.jpg",
      title: "Tailoring Deep Espresso",
      caption: "Siluet lipit ganda berwarna cokelat tua yang kaya karakter.",
    },
    {
      id: "gal-04",
      src: "/src/assets/images/prod_cardigan_sage_1798603413535.jpg",
      title: "Rajutan Botanical Sage",
      caption: "Kardigan rib hijau zaitun lembut untuk lapisan kerja harian.",
    },
  ],

  sizeGuide: {
    note: "Seluruh pengukuran dicantumkan dalam sentimeter (cm) pada kondisi pakaian diletakkan mendatar. Toleransi perbedaan ukuran sekitar 1–2 cm dapat terjadi akibat karakter kain dan proses produksi.",
    tops: {
      title: "Atasan, Blazer & Outerwear",
      columns: ["Ukuran", "Lingkar Dada", "Lebar Bahu", "Panjang Baju", "Panjang Lengan"],
      rows: [
        ["XS", "94 cm", "40 cm", "66 cm", "58 cm"],
        ["S", "100 cm", "42 cm", "68 cm", "59 cm"],
        ["M", "106 cm", "44 cm", "70 cm", "61 cm"],
        ["L", "112 cm", "46 cm", "72 cm", "62 cm"],
        ["XL", "118 cm", "48 cm", "74 cm", "64 cm"],
        ["XXL", "124 cm", "50 cm", "76 cm", "65 cm"],
      ],
    },
    bottoms: {
      title: "Celana Panjang (Trousers & Chino)",
      columns: ["Ukuran", "Lingkar Pinggang", "Lingkar Pinggul", "Panjang Celana"],
      rows: [
        ["XS", "68 cm", "94 cm", "98 cm"],
        ["S", "72 cm", "98 cm", "100 cm"],
        ["M", "78 cm", "104 cm", "102 cm"],
        ["L", "84 cm", "110 cm", "103 cm"],
        ["XL", "90 cm", "116 cm", "104 cm"],
        ["XXL", "96 cm", "122 cm", "105 cm"],
      ],
    },
  },

  brandStory: {
    kicker: "Tentang Kala Atelier",
    title: "Dirancang untuk dipakai lebih sering, dalam warna yang lebih hidup.",
    paragraphs: [
      "Setiap potongan di Kala Atelier dimulai dari pertanyaan sederhana: bagaimana membuat pakaian kerja dan santai terasa nyaman setelah delapan jam dipakai sekaligus memberi karakter kuat lewat warna?",
      "Kami memadukan warna alam yang tak lekang waktu—hijau hutan, biru slate, terakota, cokelat espresso, hingga camel hangat—dengan serat alami seperti linen, katun sisir, dan campuran wol ringan.",
    ],
    commitments: [
      {
        title: "Pratinjau Warna Realistis",
        detail:
          "Setiap pilihan warna menampilkan pratinjau langsung pada kartu maupun halaman detail produk agar Anda yakin sebelum memilih ukuran.",
      },
      {
        title: "Validasi Stok Per Varian",
        detail:
          "Ketersediaan dicek per kombinasi warna dan ukuran. Konfirmasi akhir stok dan ongkos kirim dilakukan langsung oleh tim toko melalui WhatsApp.",
      },
      {
        title: "Konsultasi Ukuran & Padu Padan",
        detail:
          "Manfaatkan Konsultan Gaya AI di pojok kanan bawah atau hubungi admin kami untuk membandingkan siluet dan paduan warna sebelum memesan.",
      },
    ],
  },

  faq: [
    {
      question: "Bagaimana cara memesan produk di Kala Atelier?",
      answer:
        "Pilih produk, klik pilihan warna untuk melihat pratinjau baju yang sesuai, tentukan ukuran yang tersedia, lalu tambahkan ke keranjang. Setelah menekan tombol Checkout via WhatsApp dan mengisi data pengiriman, sistem menyusun ringkasan otomatis. Pesanan dikonfirmasi oleh admin kami sebelum pembayaran.",
    },
    {
      question: "Bagaimana cara memilih ukuran yang paling tepat?",
      answer:
        "Buka tombol Panduan Ukuran pada halaman detail produk untuk mencocokkan lingkar dada, bahu, panjang baju, atau pinggang Anda dengan tabel kami. Jika Anda berada di antara dua ukuran, pilih ukuran lebih besar untuk potongan relaks.",
    },
    {
      question: "Apakah stok yang tampil di website sudah pasti tersedia?",
      answer:
        "Data stok yang tampil menjadi acuan awal berdasarkan katalog toko saat ini. Karena transaksi akhir berlangsung melalui WhatsApp dan belum terhubung ke payment gateway otomatis, tim kami akan memverifikasi kembali ketersediaan fisik sebelum pembayaran.",
    },
    {
      question: "Bagaimana kebijakan penukaran ukuran atau pengembalian?",
      answer:
        "Silakan sesuaikan ketentuan penukaran ukuran pada file konfigurasi pusat (/shared/appConfig.js) sesuai SOP resmi bisnis Anda. Secara umum, konfirmasi penukaran dapat didiskusikan langsung dengan admin toko melalui WhatsApp.",
    },
    {
      question: "Berapa lama estimasi pengiriman pesanan?",
      answer:
        "Estimasi pengiriman mengikuti kurir dan kota tujuan yang Anda pilih saat konfirmasi ongkos kirim bersama admin WhatsApp.",
    },
    {
      question: "Bagaimana cara menghubungi tim Kala Atelier?",
      answer:
        "Anda dapat menghubungi kami melalui WhatsApp atau email pada bagian bawah website pada jam operasional Senin – Sabtu, 10.00 – 19.00 WIB.",
    },
  ],

  shipping: {
    information:
      "Pengiriman menggunakan kurir reguler maupun instan sesuai area tujuan. Ongkos kirim dihitung dan dikonfirmasi langsung oleh tim toko melalui WhatsApp sebelum pembayaran.",
    estimatedDelivery: "Estimasi konfirmasi & proses pengiriman disesuaikan oleh toko saat verifikasi pesanan.",
    exchangePolicy:
      "Ketentuan penukaran ukuran dan pengembalian diatur oleh pemilik toko; hubungi WhatsApp resmi untuk informasi sebelum pemesanan.",
  },

  socialMedia: {
    instagram: "https://instagram.com/kalaatelier.id",
  },
};

export function formatRupiah(amount) {
  const numeric = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(numeric));
}

export default APP_CONFIG;

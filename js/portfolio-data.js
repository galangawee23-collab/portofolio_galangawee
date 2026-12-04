/**
 * ============================================================================
 * DATA PORTOFOLIO — DARUL GALANG ADITYA
 * ============================================================================
 * File ini adalah pusat seluruh teks, kontak, profil, dan daftar karya.
 *
 * CARA EDIT PALING MUDAH (TANPA CODING):
 * 1. Buka file "editor.html" di browser (klik dua kali file editor.html).
 * 2. Isi atau ubah teks melalui formulir yang tampil di layar.
 * 3. Klik tombol "Unduh portfolio-data.js" lalu timpa file ini di folder js/.
 *
 * ATAU EDIT LANGSUNG DI FILE INI:
 * - Cukup ubah teks di dalam tanda kutip "..." (jangan hapus tanda kutip atau koma).
 * - Bagian bertuliskan "[ISI DI SINI]" menandakan data yang belum Anda isi.
 * ============================================================================
 */

window.PORTFOLIO_DATA = {
  identitas: {
    namaLengkap: "DARUL GALANG ADITYA",
    namaPanggilan: "GALANG",
    inisial: "DGA",
    status: "Pelajar Desain Komunikasi Visual (DKV)",
    headlineBaris1: "VISUAL",
    headlineBaris2: "CHARACTER",
    headlineBaris3: "& IDENTITY",
    subHeadline:
      "Graphic Design, Poster Design, Visual Branding, dan Eksplorasi Visual.",
    perkenalanSingkat:
      "Mengubah ide menjadi karya visual yang memiliki karakter, makna, dan identitas tersendiri — bukan sekadar estetika, tetapi visual yang menyampaikan pesan dan menciptakan kesan.",
    ketersediaan: "[ISI DI SINI]",
    lokasi: "Jawa Barat",
    fotoProfil: "assets/POTO PROFIL.jpeg",
    fotoProfilAlt: "Potret Darul Galang Aditya",
    fotoProfilWidth: 665,
    fotoProfilHeight: 1184,
    fotoHero: "assets/profil-transparent.png",
    fotoHeroWidth: 570,
    fotoHeroHeight: 1058,
    fotoSekunder: "assets/POTO PROFIL2.jpeg",
    fotoSekunderWidth: 644,
    fotoSekunderHeight: 1409
  },

  tentang: {
    bio: "Saya adalah pelajar Desain Komunikasi Visual yang memiliki ketertarikan pada eksplorasi visual, desain grafis, dan tipografi. Saya senang mengubah ide menjadi karya visual yang memiliki karakter, makna, dan identitas tersendiri. Bagi saya, desain bukan hanya tentang estetika, tetapi juga tentang bagaimana sebuah visual mampu menyampaikan pesan dan menciptakan kesan.",
    minatDesain: [
      "Graphic Design",
      "Poster Design",
      "Visual Branding",
      "Eksplorasi Visual",
      "Tipografi"
    ],
    kemampuan: [
      { judul: "Poster & Editorial Layout", deskripsi: "Layout Composition, Visual Hierarchy, Grid System" },
      { judul: "Visual Branding & Identity", deskripsi: "Logo Design, Brand Identity, Visual System" },
      { judul: "Tipografi & Eksplorasi Visual", deskripsi: "Typography, Font Pairing, Visual Experiment" },
      { judul: "Media Promosi Cetak & Digital", deskripsi: "Print Design, Social Media Design, Promotional Media" }
    ],
    software: [
      { nama: "Canva", kategori: "Desain Grafis & Konten" },
      { nama: "Adobe Photoshop", kategori: "Manipulasi Foto / Raster" },
      { nama: "Adobe Illustrator", kategori: "Desain Grafis / Vector" },
      { nama: "CapCut", kategori: "Video & Motion Editing" },
      { nama: "Figma", kategori: "Layout / UI Mockup" },
      { nama: "Affinity", kategori: "Vector & Layout Grafis" },
      { nama: "Blender", kategori: "3D Visual & Modeling" }
    ],
    perjalananDKV: [
      {
        periode: "Eksplorasi Desain Grafis",
        judul: "Pengembangan Kreativitas & Karakter Visual",
        keterangan: "Poster & Editorial Design — Layout, Tipografi & Komposisi"
      },
      {
        periode: "Visual Branding",
        judul: "Logo & Identitas Visual",
        keterangan: "Brand Identity & Visual System"
      },
      {
        periode: "Proyek Kreatif",
        judul: "School Project & Personal Project",
        keterangan: "Eksplorasi konsep desain melalui proyek sekolah dan mandiri"
      }
    ],
    prestasi: [
      {
        tahun: "Oktober 2026",
        judul: "UI/UX IT Fest 2026",
        penyelenggara: "HIMA TU UNW (Universitas Ngudi Waluyo)",
        keterangan: "Berpartisipasi dalam kompetisi UI/UX IT Fest 2026 dalam rangka IT Festival 2026",
        nomor: "017/UIUX-COMP/PESERTA/X/2026",
        tipe: "Kompetisi"
      },
      {
        tahun: "13 Februari 2026",
        judul: "UI/UX Design with Figma",
        penyelenggara: "Gamelab Indonesia & Educa Studio",
        keterangan: "Program peningkatan kompetensi desain UI/UX menggunakan Figma — Nilai 91 · Lulus",
        nomor: "Nilai 91 · Lulus",
        tipe: "Pelatihan"
      }
    ]
  },

  kontak: {
    email: "galangawee23@gmail.com",
    instagram: "imawee23_",
    instagramUrl: "https://instagram.com/imawee23_",
    tiktok: "imawee23_",
    tiktokUrl: "https://www.tiktok.com/@imawee23_",
    telegram: "galangbhizer",
    telegramUrl: "https://t.me/galangbhizer",
    whatsapp: "085284215647",
    whatsappLink: "https://wa.me/6285284215647",
    catatanKontak:
      "Terbuka untuk peluang magang/PKL, kolaborasi proyek desain grafis, rekrutmen kreatif, maupun diskusi karya."
  },

  /**
   * DAFTAR KARYA
   * Catatan penting:
   * - "unggulan: true" akan menampilkan karya di halaman Beranda (maksimal 6 karya disarankan).
   * - Semua gambar ditampilkan sesuai proporsi asli (tanpa crop, tanpa ubah warna).
   * - Jika informasi belum tersedia, dibiarkan "[ISI DI SINI]".
   */
  karya: [
    {
      id: "01",
      slug: "nissan-skyline-gtr34",
      judul: "NISSAN SKYLINE GT-R34",
      kategori: "Automotive Poster Design",
      tahun: "2025",
      klien: "PERSONAL PROJECT",
      peran: "Graphic Designer",
      software: "Adobe Photoshop",
      unggulan: true,
      gambar: [
        {
          src: "assets/POSTER MOBIL.png",
          label: "Poster Utama",
          width: 2480,
          height: 3508
        }
      ],
      ringkasan: "Poster otomotif Nissan Skyline GT-R R34 dengan gaya Japanese Editorial bernuansa racing.",
      konsep: "Poster otomotif Nissan Skyline GT-R R34 dengan gaya Japanese Editorial, memadukan fotografi, tipografi tebal, dan elemen grafis bernuansa racing.",
      tujuan: "Menonjolkan karakter ikonik Nissan Skyline GT-R R34 melalui komposisi visual yang berani, sporty, dan dinamis.",
      proses: "Dimulai dari pemilihan referensi dan foto, dilanjutkan dengan penyusunan layout, eksplorasi tipografi, pemilihan warna, dan penambahan elemen grafis.",
      cerita: "Terinspirasi dari budaya otomotif Jepang dan karakter Nissan Skyline GT-R R34 yang ikonik, diterjemahkan ke dalam poster bergaya modern dan ekspresif."
    },
    {
      id: "02",
      slug: "nike-dunk-low-big-sale",
      judul: "NIKE DUNK LOW — BIG SALE",
      kategori: "Advertising Poster Design",
      tahun: "2026",
      klien: "PERSONAL PROJECT",
      peran: "Graphic Designer",
      software: "Canva",
      unggulan: true,
      gambar: [
        {
          src: "assets/POSTER NIKE.png",
          label: "Poster Promosi",
          width: 1620,
          height: 2025
        }
      ],
      ringkasan: "Poster promosi Nike Dunk Low dengan gaya commercial advertising yang berani dan informatif.",
      konsep: "Poster promosi Nike Dunk Low dengan gaya commercial advertising, memadukan fotografi produk, tipografi bold, dan elemen grafis modern.",
      tujuan: "Menarik perhatian audiens dan menonjolkan produk melalui visual promosi yang mencolok serta informatif.",
      proses: "Dimulai dari pemilihan foto produk, penyusunan komposisi, eksplorasi tipografi, penerapan warna kontras, dan penambahan elemen promosi.",
      cerita: "Terinspirasi dari gaya iklan streetwear dan budaya sneakers, karya ini mengeksplorasi perpaduan visual yang berani untuk membangun kesan sporty dan menarik perhatian."
    },
    {
      id: "03",
      slug: "subangkeun-poster-website",
      judul: "SUBANGKEUN — JAJAH ALAMNA",
      kategori: "UI/UX & Website Design",
      tahun: "2026",
      klien: "School Project — SMK-IT As-Syifa",
      peran: "UI/UX & Visual Design",
      software: "FIGMA",
      unggulan: true,
      gambar: [
        {
          src: "assets/POSTER WEB Subangkeun.jpg",
          label: "Poster Presentasi Website",
          width: 2121,
          height: 2999
        }
      ],
      ringkasan: "Perancangan website Subangkeun sebagai platform informasi pariwisata dan budaya Subang.",
      konsep: "Perancangan website Subangkeun sebagai platform informasi pariwisata dan budaya Subang dengan tampilan modern dan identitas visual lokal.",
      tujuan: "Memudahkan pengguna menemukan informasi wisata, penginapan, event, dan merchandise khas Subang dalam satu platform.",
      proses: "Dimulai dari pengembangan konsep, penyusunan struktur halaman, perancangan UI, pemilihan warna, hingga pembuatan mockup website.",
      cerita: "Terinspirasi dari potensi wisata dan kekayaan budaya Subang, Subangkeun dirancang untuk memperkenalkan berbagai daya tarik daerah melalui platform digital yang informatif dan menarik."
    },
    {
      id: "04",
      slug: "school-building-retro-design",
      judul: "SCHOOL BUILDING — RETRO COLLAGE",
      kategori: "Retro Collage Poster Design",
      tahun: "2025",
      klien: "PERSONAL PROJECT",
      peran: "Graphic Designer",
      software: "Adobe Photoshop",
      unggulan: true,
      gambar: [
        {
          src: "assets/POSTER retro design smk-galang.png",
          label: "Poster Eksplorasi Retro",
          width: 2480,
          height: 3508
        }
      ],
      ringkasan: "Poster bertema School Building dengan gaya retro collage dan tipografi ekspresif.",
      konsep: "Poster bertema School Building dengan gaya retro collage, memadukan fotografi bangunan, tipografi ekspresif, dan elemen visual bergaya vintage.",
      tujuan: "Menampilkan bangunan sekolah melalui pendekatan visual yang kreatif, unik, dan menarik perhatian.",
      proses: "Dimulai dari pemilihan foto bangunan, penyusunan komposisi, eksplorasi tipografi, pengolahan warna, dan penambahan tekstur serta elemen kolase.",
      cerita: "Terinspirasi dari estetika desain retro dan poster editorial, karya ini mengeksplorasi perpaduan elemen klasik dengan komposisi visual yang lebih modern dan ekspresif."
    },
    {
      id: "05",
      slug: "moontesse-steak-house-mockup",
      judul: "MOONTESSE STEAK HOUSE",
      kategori: "UI/UX & Website Design",
      tahun: "2026",
      klien: "GAMELAB PROJECT",
      peran: "UI/UX Designer",
      software: "FIGMA",
      unggulan: true,
      gambar: [
        {
          src: "assets/mockup website steak.png",
          label: "Mockup UI/UX Website",
          width: 1620,
          height: 1620
        }
      ],
      ringkasan: "Perancangan website Moontesse Steak House dengan tampilan modern dan elegan.",
      konsep: "Perancangan website Moontesse Steak House dengan tampilan modern dan elegan untuk menghadirkan pengalaman digital restoran.",
      tujuan: "Memudahkan pengguna menjelajahi menu, melakukan reservasi, dan mengakses informasi restoran melalui satu platform.",
      proses: "Dimulai dari penyusunan struktur halaman, perancangan layout, pemilihan warna dan tipografi, hingga pembuatan desain antarmuka berbagai perangkat.",
      cerita: "Terinspirasi dari suasana restoran steakhouse yang elegan, desain ini menggabungkan visual makanan berkualitas dengan antarmuka yang modern dan mudah digunakan."
    },
    {
      id: "06",
      slug: "adidas-spezial-xbanner",
      judul: "ADIDAS SPEZIAL — X-BANNER",
      kategori: "Advertising Banner Design",
      tahun: "2026",
      klien: "PERSONAL PROJECT",
      peran: "Graphic Designer",
      software: "Affinity",
      unggulan: true,
      gambar: [
        {
          src: "assets/xbanner.ADIDAS-Galang.jpg",
          label: "Desain X-Banner",
          width: 7087,
          height: 18898
        }
      ],
      ringkasan: "Banner promosi Adidas Spezial dengan pendekatan minimalis dan sporty.",
      konsep: "Banner promosi Adidas Spezial dengan pendekatan minimalis dan sporty, menggabungkan fotografi produk, tipografi, serta elemen identitas merek.",
      tujuan: "Menonjolkan karakter produk melalui tampilan promosi yang sederhana, menarik, dan mudah dikenali.",
      proses: "Dimulai dari pemilihan foto produk, penyusunan komposisi, eksplorasi tipografi, penerapan warna, dan penempatan elemen branding.",
      cerita: "Terinspirasi dari karakter klasik Adidas Spezial dan gaya visual sporty, karya ini mengutamakan kesederhanaan untuk memperkuat daya tarik produk."
    },
    {
      id: "07",
      slug: "stop-bullying-satu-kata-satu-luka",
      judul: "STOP BULLYING — SATU KATA SATU LUKA",
      kategori: "Social Campaign Poster Design",
      tahun: "2025",
      klien: "School Project — PAS DKV",
      peran: "Graphic Designer & Illustrator",
      software: "Adobe Illustrator",
      unggulan: false,
      gambar: [
        {
          src: "assets/POSTER BULLYING.png",
          label: "Poster Kampanye Sosial",
          width: 3508,
          height: 4960
        }
      ],
      ringkasan: "Poster kampanye anti-bullying dengan ilustrasi kartun, tipografi ekspresif, dan warna kontras.",
      konsep: "Poster kampanye anti-bullying dengan pendekatan ilustrasi kartun, tipografi ekspresif, dan warna kontras.",
      tujuan: "Meningkatkan kesadaran tentang dampak perundungan serta mengajak audiens untuk menghargai sesama.",
      proses: "Dimulai dari pengembangan ide, pembuatan ilustrasi karakter, penyusunan komposisi, eksplorasi tipografi, dan pemilihan warna.",
      cerita: "Terinspirasi dari dampak perkataan dan tindakan negatif terhadap seseorang. Melalui slogan \"Satu Kata Satu Luka\", poster ini mengingatkan bahwa setiap ucapan dapat meninggalkan bekas bagi orang lain."
    },
    {
      id: "08",
      slug: "hari-aids-sedunia",
      judul: "HARI AIDS SEDUNIA — SATU RANGKULAN",
      kategori: "Poster Design",
      tahun: "2026",
      klien: "Lomba Desain Poster Hari AIDS Sedunia 2026 Tingkat Kabupaten Subang",
      peran: "Konsep dan Desain Poster",
      software: "Canva",
      unggulan: false,
      gambar: [
        {
          src: "assets/POSTER HARI AIDS SEDUNIA.png",
          label: "Poster Kampanye",
          width: 2121,
          height: 2999
        }
      ],
      ringkasan: "Poster kampanye sosial bertema dukungan keluarga dan lingkungan bagi ODHA.",
      konsep: "Poster kampanye sosial bertema dukungan keluarga dan lingkungan bagi ODHA, dengan pesan bahwa kepedulian dan rangkulan dapat memberikan harapan.",
      tujuan: "Mengajak masyarakat membangun lingkungan yang suportif serta mengurangi stigma dan diskriminasi terhadap ODHA.",
      proses: "Mengembangkan konsep visual, menyusun ilustrasi kebersamaan, memilih warna cerah, serta mengatur tipografi dan elemen poster.",
      cerita: "Mengangkat pesan bahwa dukungan tidak harus berupa hal besar. Kepedulian sederhana dari keluarga dan lingkungan dapat menjadi kekuatan bagi ODHA dalam menjalani perawatan."
    },
    {
      id: "09",
      slug: "poster-edukasi-3respect",
      judul: "3RESPECT — JADI PRIBADI LEBIH BAIK",
      kategori: "Poster Design",
      tahun: "2026",
      klien: "SMK-IT As-Syifa Boarding School",
      peran: "Desainer Grafis",
      software: "Canva",
      unggulan: false,
      gambar: [
        {
          src: "assets/POSTER EDUKASI.jpg",
          label: "Poster Edukasi",
          width: 2406,
          height: 3500
        }
      ],
      ringkasan: "Poster edukasi yang mengangkat nilai Respect to Time, Respect to People, dan Respect to System.",
      konsep: "Poster edukasi yang mengangkat tiga nilai utama, yaitu Respect to Time, Respect to People, dan Respect to System.",
      tujuan: "Mengajak siswa membangun kedisiplinan, menghargai sesama, dan menaati aturan.",
      proses: "Menyusun hierarki informasi, memilih warna biru toska, serta memadukan tipografi dan ikon agar pesan mudah dipahami.",
      cerita: "Karya ini menyampaikan bahwa menjadi pribadi yang lebih baik dimulai dari kebiasaan sederhana: menghargai waktu, orang lain, dan aturan."
    },
    {
      id: "10",
      slug: "spmb-smk-it-assyifa",
      judul: "SPMB SMK-IT AS-SYIFA 2025/2026",
      kategori: "Promotional Poster Design",
      tahun: "2025",
      klien: "SMK-IT As-Syifa Boarding School",
      peran: "Desainer Grafis",
      software: "Adobe Photoshop",
      unggulan: false,
      gambar: [
        {
          src: "assets/POSTER SPMB-GALANG.png",
          label: "Poster Informasi SPMB",
          width: 2480,
          height: 3508
        }
      ],
      ringkasan: "Poster promosi sekolah yang menampilkan identitas, program unggulan, jurusan, dan fasilitas SMK-IT As-Syifa.",
      konsep: "Poster promosi sekolah yang menampilkan identitas, program unggulan, jurusan, dan fasilitas SMK-IT As-Syifa.",
      tujuan: "Menyampaikan informasi penerimaan siswa baru sekaligus menarik minat calon peserta didik dan orang tua.",
      proses: "Menggabungkan foto sekolah, siswa, fasilitas, serta informasi program dan jurusan dengan tata letak yang terstruktur.",
      cerita: "Desain ini dibuat untuk memperkenalkan keunggulan sekolah melalui visual informatif yang menggambarkan lingkungan belajar dan berbagai kesempatan pengembangan diri."
    },
    {
      id: "11",
      slug: "leaflet-dkv-assyifa",
      judul: "LEAFLET JURUSAN DKV SMK-IT AS-SYIFA",
      kategori: "Graphic Design",
      tahun: "2026",
      klien: "SMK-IT As-Syifa Boarding School",
      peran: "Graphic Designer",
      software: "Canva",
      unggulan: false,
      gambar: [
        {
          src: "assets/LEAFLET 1.png",
          label: "Halaman Depan / Cover",
          width: 4000,
          height: 2819
        },
        {
          src: "assets/LEAFLET 1(2).png",
          label: "Halaman Isi / Detail Program",
          width: 4000,
          height: 2819
        }
      ],
      ringkasan: "Leaflet promosi dua sisi dengan gaya modern dan informatif menggunakan warna turquoise dan putih.",
      konsep: "Leaflet promosi dua sisi dengan gaya modern dan informatif, menggunakan warna turquoise dan putih sesuai identitas visual sekolah.",
      tujuan: "Memperkenalkan jurusan DKV kepada calon peserta didik melalui media promosi yang menarik dan mudah dipahami.",
      proses: "Menyusun informasi, menentukan warna, mengatur tata letak, serta menggabungkan foto dan elemen visual pada kedua sisi leaflet.",
      cerita: "Leaflet ini dirancang untuk mengenalkan program DKV, mulai dari fasilitas dan keunggulan hingga prospek karier serta informasi pendaftaran."
    },
    {
      id: "12",
      slug: "kopi-kebun-promosi",
      judul: "KOPI KEBUN — NIKMAT KOPINYA MANTAP",
      kategori: "Graphic Design",
      tahun: "2026",
      klien: "PERSONAL PROJECT",
      peran: "Graphic Designer",
      software: "Adobe Photoshop",
      unggulan: false,
      gambar: [
        {
          src: "assets/POSTER kopi mantap.png",
          label: "Poster Produk",
          width: 2480,
          height: 3508
        }
      ],
      ringkasan: "Poster promosi minuman kopi dengan nuansa perkebunan, warna hangat, dan elemen alam.",
      konsep: "Poster promosi minuman kopi dengan nuansa perkebunan, warna hangat, dan elemen alam untuk membangun kesan segar dan menggugah selera.",
      tujuan: "Menarik perhatian audiens dan memperkenalkan produk Kopi Kebun melalui visual yang menarik dan mudah dikenali.",
      proses: "Menggabungkan foto produk kopi, latar perkebunan, biji kopi, dan elemen pendukung dengan komposisi serta tipografi yang menonjol.",
      cerita: "Desain ini mengangkat suasana perkebunan kopi sebagai identitas visual produk. Perpaduan warna kuning, hijau, dan cokelat digunakan untuk memperkuat kesan alami sekaligus menonjolkan minuman sebagai fokus utama."
    },
    {
      id: "13",
      slug: "ana-kurma-modern",
      judul: "ANA KURMA — KEMURNIAN RASA",
      kategori: "Graphic Design",
      tahun: "2026",
      klien: "Ana Kurma",
      peran: "Graphic Designer",
      software: "Canva",
      unggulan: false,
      gambar: [
        {
          src: "assets/POSTER anakurmamodern.png",
          label: "Visual Media Sosial",
          width: 1080,
          height: 1080
        }
      ],
      ringkasan: "Poster promosi kurma dengan gaya elegan dan sentuhan ornamen khas Timur Tengah.",
      konsep: "Poster promosi kurma dengan gaya elegan dan sentuhan ornamen khas Timur Tengah, didominasi warna putih, cokelat, dan emas.",
      tujuan: "Memperkenalkan produk Ana Kurma sekaligus membangun kesan premium, alami, dan berkualitas.",
      proses: "Menggabungkan visual produk kurma, ornamen dekoratif, ilustrasi lentera, serta tipografi dengan komposisi yang elegan.",
      cerita: "Desain ini mengangkat kesan kemurnian dan kebaikan alami kurma melalui perpaduan warna hangat dan elemen dekoratif yang terinspirasi dari nuansa Timur Tengah."
    },
    {
      id: "14",
      slug: "id-card-desainer-landscape",
      judul: "ID CARD DESAINER — VERSI LANDSCAPE",
      kategori: "Graphic Design",
      tahun: "2026",
      klien: "PERSONAL PROJECT",
      peran: "Graphic Designer",
      software: "Canva",
      unggulan: false,
      gambar: [
        {
          src: "assets/DESAIN ID CARD D.png",
          label: "Sisi Depan (Landscape)",
          width: 2031,
          height: 1299
        },
        {
          src: "assets/DESAIN ID CARD B.png",
          label: "Sisi Belakang (Landscape)",
          width: 2031,
          height: 1299
        }
      ],
      ringkasan: "Desain biodata dua halaman bergaya playful retro dengan warna kuning-oranye dan tipografi pixel.",
      konsep: "Desain biodata dua halaman dengan gaya playful retro, memadukan warna kuning-oranye, tipografi pixel, dan ilustrasi dekoratif.",
      tujuan: "Menyajikan identitas dan informasi kontak pribadi secara menarik, ekspresif, dan mudah dibaca.",
      proses: "Menyusun layout, mengolah foto, memilih tipografi, serta memadukan ikon dan elemen dekoratif agar kedua halaman terlihat konsisten.",
      cerita: "Karya ini dibuat untuk memperkenalkan identitas diri melalui pendekatan visual yang ceria dan memiliki karakter tersendiri."
    },
    {
      id: "15",
      slug: "id-card-desainer-portrait",
      judul: "ID CARD DESAINER — VERSI PORTRAIT",
      kategori: "Graphic Design",
      tahun: "2026",
      klien: "PERSONAL PROJECT",
      peran: "Graphic Designer",
      software: "Canva",
      unggulan: false,
      gambar: [
        {
          src: "assets/DESAIN ID CARD PD.png",
          label: "Sisi Depan (Portrait)",
          width: 1346,
          height: 2079
        },
        {
          src: "assets/DESAIN ID CARD PB.png",
          label: "Sisi Belakang (Portrait)",
          width: 1346,
          height: 2079
        }
      ],
      ringkasan: "Desain profil pribadi bergaya playful retro dengan dominasi warna kuning-oranye dan tipografi pixel.",
      konsep: "Desain profil pribadi bergaya playful retro dengan dominasi warna kuning dan oranye, tipografi pixel, serta ilustrasi dekoratif.",
      tujuan: "Memperkenalkan identitas diri dan informasi kontak melalui tampilan visual yang menarik dan ekspresif.",
      proses: "Mengolah foto, menyusun layout, memilih tipografi, serta memadukan ikon dan elemen grafis agar kedua halaman konsisten.",
      cerita: "Karya ini menjadi media untuk menampilkan identitas diri dengan gaya visual yang ceria, unik, dan mencerminkan karakter kreatif."
    }
  ],

  /**
   * DAFTAR PENGHARGAAN & SERTIFIKAT
   * Semua gambar sertifikat ditampilkan utuh sesuai proporsi asli (tanpa crop).
   */
  penghargaan: [
    {
      id: "01",
      judul: "Sertifikat Penghargaan — Lomba UI/UX IT Fest 2026",
      kategori: "Kompetisi",
      penyelenggara: "HIMA TU UNW (Universitas Ngudi Waluyo)",
      tanggal: "Oktober 2026",
      nomor: "017/UIUX-COMP/PESERTA/X/2026",
      gambar: "assets/SERTIFIKAT LOMBA UIUX.png",
      width: 1920,
      height: 1080,
      deskripsi:
        "Sertifikat penghargaan atas partisipasi dalam Lomba UI/UX IT Fest 2026 yang diselenggarakan oleh HIMA TU Universitas Ngudi Waluyo dalam rangka IT Festival 2026."
    },
    {
      id: "02",
      judul: "Sertifikat Kelulusan — Desain UI/UX dengan Figma",
      kategori: "Pelatihan",
      penyelenggara: "Gamelab Indonesia & Educa Studio",
      tanggal: "13 Februari 2026",
      nomor: "GL8710352602 · Nilai 91 (Lulus)",
      gambar: "assets/SERTIFIKAT GAMELAB.png",
      width: 1920,
      height: 1080,
      deskripsi:
        "Dinyatakan lulus dengan nilai 91 dalam program peningkatan kompetensi pada kelas Desain UI/UX dengan Figma di Gamelab Indonesia."
    },
    {
      id: "03",
      judul: "Certificate of Course Completion — Designing Brand Identity",
      kategori: "E-Learning",
      penyelenggara: "MySkill · Graphic Design Fundamental",
      tanggal: "22 November 2025",
      nomor: "MS-22/11/2025-u9mU4Sbe4TGsS8jm8os7",
      gambar: "assets/SERTIFIKAT MYSKILL2.png",
      width: 1920,
      height: 1080,
      deskripsi:
        "Menyelesaikan program E-Learning MySkill dengan topik Graphic Design Fundamental: Designing Brand Identity."
    },
    {
      id: "04",
      judul: "Certificate of Course Completion — Design Terminology",
      kategori: "E-Learning",
      penyelenggara: "MySkill · Graphic Design Fundamental",
      tanggal: "12 September 2025",
      nomor: "MS-12/9/2025-XU1FkkwDdqpOX1Q59toc",
      gambar: "assets/SERTIFIKAT MYSKILL3.png",
      width: 1920,
      height: 1080,
      deskripsi:
        "Menyelesaikan program E-Learning MySkill dengan topik Graphic Design Fundamental: Design Terminology."
    },
    {
      id: "05",
      judul: "Certificate of Course Completion — Design Principles",
      kategori: "E-Learning",
      penyelenggara: "MySkill · Graphic Design Fundamental",
      tanggal: "11 September 2025",
      nomor: "MS-11/9/2025-epiGkAzby8cqQwTkGfBI",
      gambar: "assets/SERTIFIKAT MYSKILL1.png",
      width: 1920,
      height: 1080,
      deskripsi:
        "Menyelesaikan program E-Learning MySkill dengan topik Graphic Design Fundamental: Design Principles."
    }
  ]
};

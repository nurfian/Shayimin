import { Product, SiteContent } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_studykit_workspace_1797748856786.jpg';
export const BRAND_LOGO = '/src/assets/images/studykit_logo_v2_1797757394531.jpg';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  bannerTitle: 'Belajar Lebih Mudah, Produktif Setiap Hari!',
  bannerSubtitle: 'Temukan berbagai template dan perlengkapan digital untuk mendukung kegiatan kuliahmu.',
  promoNotice: 'Hemat hingga 35% untuk Paket Bundling Mahasiswa Semester Baru.',
  promoEnabled: true,
  storeName: 'StudyKit',
  storeTagline: 'Your Digital Study Companion.',
  storeSlogan: 'Semua Kebutuhan Kuliah dalam Satu Tempat.',
  aboutTitle: 'Dirancang khusus untuk alur belajar mahasiswa Indonesia.',
  aboutBody:
    'StudyKit hadir dari pengalaman mahasiswa yang sering menghabiskan waktu berjam-jam hanya untuk merapikan format tugas, menyusun slide presentasi, atau mengatur jadwal kuliah. Kami menyusun template digital siap pakai dengan desain bersih, rapi, dan mudah disesuaikan di PowerPoint, Canva, Google Docs, Notion, maupun tablet — agar kamu bisa lebih fokus pada substansi dan hasil belajar terbaikmu.',
  contactEmail: 'halo@studykit.id',
  contactWhatsapp: '628134867135',
  instagramHandle: '',
  tiktokHandle: '@studykit.id',
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'sk-ppt-lavender-deck',
    name: 'Lavender Academic Slide Deck',
    slug: 'lavender-academic-slide-deck',
    category: 'Template PPT',
    price: 10000,
    originalPrice: 20000,
    shortDescription: '45 slide presentasi kuliah modern bernuansa lavender dan cream untuk seminar, tugas kelompok, hingga sidang skripsi.',
    description:
      'Lavender Academic Slide Deck membantu presentasimu tampil tertata, tenang, dan profesional di depan dosen maupun audiens. Dilengkapi 45 tata letak unik mulai dari pendahuluan, tinjauan pustaka, grafik data, tabel perbandingan, hingga kesimpulan dan sesi tanya jawab.',
    benefits: [
      '45 slide rasio 16:9 siap edit tanpa instalasi font rumit',
      'Kompatibel di PowerPoint, Google Slides, dan Canva',
      'Sudah termasuk diagram alur, matriks SWOT, dan chart data',
      'Palet warna selaras yang nyaman dilihat di layar proyektor',
    ],
    fileFormat: 'PPTX, Google Slides & Link Canva',
    howToUse:
      'Setelah pesanan terverifikasi, buka tautan file yang tersedia di halaman Riwayat Pesanan. Duplikat ke akun Google Slides/Canva milikmu atau unduh versi .pptx untuk diedit langsung di Microsoft PowerPoint.',
    digitalFileUrl: 'https://drive.google.com/drive/folders/studykit-ppt-lavender',
    imageUrl: '/src/assets/images/product_ppt_lavender_v2_1797754647246.jpg',
    isBestSeller: true,
    isNewest: false,
    isFeatured: true,
    active: true,
  },
  {
    id: 'sk-cv-ats-editorial',
    name: 'Clean ATS & Creative CV Pack',
    slug: 'clean-ats-creative-cv-pack',
    category: 'Template CV',
    price: 15000,
    originalPrice: 25000,
    shortDescription: 'Paket 6 layout CV mahasiswa & fresh graduate ramah ATS lengkap dengan template surat lamaran magang.',
    description:
      'Siapkan berkas pendaftaran magang, beasiswa, atau kerja pertama dengan lebih percaya diri. Paket ini menggabungkan versi ATS-friendly berstruktur bersih untuk portal rekrutmen serta versi editorial minimalis dengan aksen lavender lembut untuk pengiriman langsung via email.',
    benefits: [
      '3 desain CV ramah ATS & 3 desain CV kreatif minimalis',
      'Bonus template cover letter & tracker lamaran kerja',
      'Panduan ringkas menulis poin pengalaman organisasi & proyek',
      'Tersedia ukuran A4 siap ekspor ke PDF resolusi tajam',
    ],
    fileFormat: 'DOCX, Google Docs, Canva & PDF Guide',
    howToUse:
      'Pilih format Word/Google Docs untuk CV ATS atau Canva untuk versi kreatif. Ganti bagian identitas, pendidikan, dan pengalaman sesuai panduan contoh kalimat yang disertakan, lalu ekspor sebagai PDF.',
    digitalFileUrl: 'https://drive.google.com/drive/folders/studykit-cv-pack',
    imageUrl: '/src/assets/images/product_cv_v2_1797754831927.jpg',
    isBestSeller: true,
    isNewest: false,
    isFeatured: true,
    active: true,
  },
  {
    id: 'sk-planner-semester-pro',
    name: 'Semester Academic Planner 2026',
    slug: 'semester-academic-planner-2026',
    category: 'Planner Mahasiswa',
    price: 10000,
    originalPrice: 20000,
    shortDescription: 'Planner digital interaktif dengan hyperlink bulanan, mingguan, pelacak tugas, jadwal UTS/UAS, dan habit tracker.',
    description:
      'Atur seluruh ritme satu semester dalam satu dokumen ringan. Dilengkapi navigasi hyperlink yang responsif di GoodNotes, Notability, dan Xodo sehingga kamu dapat berpindah antar jadwal kuliah, daftar deadline, catatan rapat organisasi, hingga evaluasi IPK dalam sekali ketuk.',
    benefits: [
      '120+ halaman interaktif ber-hyperlink tanpa lag',
      'Dilengkapi tracker tugas, presensi kuliah, dan target IPK',
      'Bonus 40 stiker digital pastel lavender & cream transparan',
      'Format undated sehingga bisa dipakai ulang di semester berikutnya',
    ],
    fileFormat: 'PDF Hyperlink & PNG Sticker Pack',
    howToUse:
      'Impor file PDF ke aplikasi catatan tablet (GoodNotes, Notability, Noteshelf, atau Xodo). Gunakan tab di sisi kanan untuk berpindah cepat ke jadwal mingguan atau halaman pelacak ujian.',
    digitalFileUrl: 'https://drive.google.com/drive/folders/studykit-semester-planner',
    imageUrl: '/src/assets/images/product_planner_v2_1797754833819.jpg',
    isBestSeller: true,
    isNewest: true,
    isFeatured: true,
    active: true,
  },
  {
    id: 'sk-notes-cornell-set',
    name: 'Cornell Digital Notes Collection',
    slug: 'cornell-digital-notes-collection',
    category: 'Catatan Digital',
    price: 10000,
    originalPrice: 20000,
    shortDescription: 'Set kertas catatan digital metode Cornell, grid, dot, dan lined dalam 4 nuansa kertas cream yang nyaman di mata.',
    description:
      'Ubah catatan kuliah menjadi ringkasan belajar yang mudah dipelajari kembali menjelang ujian. Sistem kolom Cornell memisahkan kata kunci, isi materi, dan rangkuman utama dalam tampilan minimalis yang tidak membuat mata cepat lelah saat membaca di layar.',
    benefits: [
      '12 variasi layout: Cornell, grid, dot, lined, dan blank',
      'Tersedia 4 tone warna kertas: Warm Cream, White, Soft Lilac, Stone',
      'Siap cetak ukuran A4/B5 maupun impor langsung ke tablet',
      'Membantu teknik active recall sebelum UTS dan UAS',
    ],
    fileFormat: 'PDF HD, GoodNotes Template & PNG',
    howToUse:
      'Unduh paket PDF dan impor sebagai template baru di aplikasi catatan favoritmu. Untuk pengguna kertas fisik, cetak halaman pilihan dengan skala 100% pada kertas A4 atau B5.',
    digitalFileUrl: 'https://drive.google.com/drive/folders/studykit-cornell-notes',
    imageUrl: '/src/assets/images/product_cornell_v2_1797754834224.jpg',
    isBestSeller: false,
    isNewest: true,
    isFeatured: false,
    active: true,
  },
  {
    id: 'sk-bundle-mahasiswa-complete',
    name: 'Complete Student Starter Bundle',
    slug: 'complete-student-starter-bundle',
    category: 'Paket Bundling Mahasiswa',
    price: 40000,
    originalPrice: 53000,
    shortDescription: 'Paket paling hemat berisi Template PPT, CV Pack, Semester Planner, Cornell Notes, dan Template Laporan Akademik.',
    description:
      'Semua kebutuhan kuliah dalam satu paket terkurasi dengan selarasnya gaya visual. Dirancang bagi mahasiswa baru maupun tingkat akhir yang ingin langsung memiliki perangkat digital lengkap untuk tugas harian, presentasi, magang, hingga persiapan skripsi.',
    benefits: [
      'Hemat Rp13.000 dibanding membeli tiap produk secara terpisah',
      'Berisi 5 koleksi utama StudyKit dengan lisensi pemakaian pribadi',
      'Seluruh font, palet warna, dan struktur dokumen seragam',
      'Gratis pembaruan versi minor selama 12 bulan',
    ],
    fileFormat: 'ZIP (PPTX, DOCX, PDF, Canva & Notion)',
    howToUse:
      'Akses folder bundling dari halaman Riwayat Pesanan. Setiap kategori telah dipisahkan dalam subfolder rapi lengkap dengan dokumen panduan mulai cepat.',
    digitalFileUrl: 'https://drive.google.com/drive/folders/studykit-complete-bundle',
    imageUrl: '/src/assets/images/product_bundle_v2_1797754833631.jpg',
    isBestSeller: true,
    isNewest: true,
    isFeatured: true,
    active: true,
  },
  {
    id: 'sk-laporan-skripsi-format',
    name: 'Template Laporan & Skripsi Rapi',
    slug: 'template-laporan-skripsi-rapi',
    category: 'Template Laporan',
    price: 8000,
    originalPrice: 15000,
    shortDescription: 'Format Word & Google Docs otomatis untuk makalah, laporan praktikum, dan skripsi lengkap dengan daftar isi dinamis.',
    description:
      'Tidak perlu lagi repot mengatur spasi, penomoran halaman romawi-arab, atau daftar gambar secara manual. Template ini sudah menerapkan Styles heading terstruktur sesuai kaidah penulisan akademik umum di perguruan tinggi Indonesia.',
    benefits: [
      'Daftar isi, daftar tabel, dan daftar gambar otomatis',
      'Margin 4-3-3-3, spasi 1.5, serta penomoran halaman terpisah per bab',
      'Sudah mencakup halaman sampul, pengesahan, dan format daftar pustaka',
      'Dilengkapi panduan singkat pemakaian di Word & Google Docs',
    ],
    fileFormat: 'DOCX & Google Docs Template',
    howToUse:
      'Buka file .docx di Microsoft Word atau impor ke Google Docs. Ganti teks placeholder pada tiap bab dengan menggunakan panel Styles agar daftar isi terbarui otomatis dalam satu klik.',
    digitalFileUrl: 'https://drive.google.com/drive/folders/studykit-laporan-skripsi',
    imageUrl: '/src/assets/images/product_laporan_skripsi_v2_1797754833946.jpg',
    isBestSeller: true,
    isNewest: false,
    isFeatured: true,
    active: true,
  },
  {
    id: 'sk-ppt-sidang-minimalis',
    name: 'Sidang & Seminar Proposal Deck',
    slug: 'sidang-seminar-proposal-deck',
    category: 'Template PPT',
    price: 20000,
    originalPrice: 35000,
    shortDescription: '36 slide terstruktur khusus untuk presentasi proposal penelitian, semhas, dan sidang akhir dengan alur metodologi.',
    description:
      'Didesain agar dosen penguji dapat mengikuti alur penelitianmu dengan cepat. Berisi kerangka latar belakang, rumusan masalah, hipotesis, bagan alur penelitian, temuan kuantitatif/kualitatif, dan rekomendasi akhir yang bersih tanpa dekorasi berlebihan.',
    benefits: [
      'Alur slide runtut sesuai format seminar proposal & sidang',
      'Slide cadangan khusus untuk antisipasi pertanyaan penguji',
      'Komponen tabel hasil uji statistik yang mudah disesuaikan',
      'Dua pilihan tema: Warm Ivory & Soft Lavender',
    ],
    fileFormat: 'PPTX & Google Slides',
    howToUse:
      'Buka file presentasi, pilih tema warna yang diinginkan, lalu masukkan poin inti penelitian serta grafik hasil pengolahan datamu pada slot yang tersedia.',
    digitalFileUrl: 'https://drive.google.com/drive/folders/studykit-ppt-sidang',
    imageUrl: '/src/assets/images/product_ppt_sidang_v2_1797754649240.jpg',
    isBestSeller: false,
    isNewest: true,
    isFeatured: false,
    active: true,
  },
  {
    id: 'sk-laporan-praktikum-pack',
    name: 'Paket Laporan Praktikum & Makalah',
    slug: 'paket-laporan-praktikum-makalah',
    category: 'Template Laporan',
    price: 15000,
    originalPrice: 25000,
    shortDescription: 'Kumpulan 4 format laporan praktikum, studi kasus, dan esai ilmiah yang ringkas serta siap pakai untuk tugas mingguan.',
    description:
      'Cocok untuk mahasiswa yang rutin mengumpulkan laporan mingguan. Dilengkapi tabel data pengamatan, kotak gambar & keterangan otomatis, serta susunan analisis yang rapi untuk mempercepat proses penyusunan tugas.',
    benefits: [
      '4 template siap pakai: Praktikum, Makalah, Studi Kasus, Review Jurnal',
      'Format tabel observasi & penomoran persamaan rapi',
      'Ukuran file ringan, cepat dibuka di laptop maupun ponsel',
      'Bebas diedit ulang untuk berbagai mata kuliah',
    ],
    fileFormat: 'DOCX & Google Docs',
    howToUse:
      'Pilih format sesuai jenis tugas mingguanmu, duplikat dokumen sebagai arsip baru, lalu isi bagian data dan pembahasan.',
    digitalFileUrl: 'https://drive.google.com/drive/folders/studykit-laporan-praktikum',
    imageUrl: '/src/assets/images/product_laporan_praktikum_v2_1797754836518.jpg',
    isBestSeller: false,
    isNewest: false,
    isFeatured: false,
    active: true,
  },
  {
    id: 'sk-custom-undangan-web',
    name: 'Undangan Website Custom',
    slug: 'undangan-website-custom',
    category: 'Layanan Custom',
    price: 0,
    shortDescription: 'Pesanan undangan digital berbasis website yang dirancang custom sesuai tema acara (pernikahan, wisuda, ulang tahun, seminar).',
    description:
      'Buat undangan digital berbasis website yang unik, responsif di HP maupun laptop, dan sepenuhnya disesuaikan dengan keinginanmu. Setiap pemesanan dilakukan secara custom melalui diskusi langsung bersama admin agar konsep, warna, teks, foto, dan fitur sesuai dengan acaramu.',
    benefits: [
      'Desain website responsif & custom penuh sesuai tema acaramu',
      'Dapat menyertakan RSVP, buku ucapan, galeri foto & Google Maps',
      'Mendukung hitung mundur acara serta musik latar pilihan',
      'Konsultasi konsep & revisi langsung bersama admin via Chat atau WhatsApp',
    ],
    fileFormat: 'Link Website Aktif (Custom)',
    howToUse:
      'Klik tombol Chat Admin di Website atau Chat via WhatsApp. Sampaikan jenis acara, tema warna, tanggal, teks/foto yang ingin ditampilkan, lalu admin akan memberikan estimasi harga dan jadwal pengerjaan.',
    digitalFileUrl: '',
    imageUrl: '/src/assets/images/product_custom_invitation_1797754086947.jpg',
    isCustomOrder: true,
    isBestSeller: false,
    isNewest: true,
    isFeatured: true,
    active: true,
  },
  {
    id: 'sk-custom-poster-acara',
    name: 'Desain Poster Acara Custom',
    slug: 'desain-poster-acara-custom',
    category: 'Layanan Custom',
    price: 0,
    shortDescription: 'Jasa desain poster custom untuk seminar, webinar, lomba kampus, konser, promosi organisasi, hingga acara pribadi.',
    description:
      'Dapatkan desain poster yang menarik, informatif, dan sesuai identitas acaramu. Karena setiap acara memiliki konsep dan kebutuhan informasi yang berbeda, seluruh detail ukuran, warna, dan tata letak dikonsultasikan langsung bersama admin melalui Chat Website atau WhatsApp.',
    benefits: [
      'Konsep visual dibuat 100% custom sesuai tema & target audiens',
      'Tersedia ukuran siap posting (IG Feed/Story) & siap cetak (A3/A4)',
      'Hasil resolusi tinggi tajam tanpa pecah saat dicetak',
      'Pendampingan & revisi melalui komunikasi langsung bersama admin',
    ],
    fileFormat: 'PNG/JPG HD & PDF Siap Cetak',
    howToUse:
      'Klik Chat Admin di Website atau Chat via WhatsApp untuk mengirim judul acara, jadwal, pembicara/isi teks, ukuran, referensi gaya, serta logo yang ingin dipasang. Admin akan mengonfirmasi harga & waktu pengerjaan.',
    digitalFileUrl: '',
    imageUrl: '/src/assets/images/product_custom_poster_1797754090075.jpg',
    isCustomOrder: true,
    isBestSeller: false,
    isNewest: true,
    isFeatured: false,
    active: true,
  },
  {
    id: 'sk-custom-banner-spanduk',
    name: 'Desain Banner & Spanduk Custom',
    slug: 'desain-banner-spanduk-custom',
    category: 'Layanan Custom',
    price: 0,
    shortDescription: 'Desain custom X-Banner, Roll-Up Banner, dan spanduk untuk seminar, pameran, bazar, wisuda, pernikahan, dan setiap acaramu.',
    description:
      'Lengkapi visual panggung, booth, maupun dekorasi acaramu dengan banner dan spanduk berdesain rapi serta mudah dibaca dari jarak jauh. Pemesanan wajib melalui diskusi custom dengan admin agar rasio ukuran, resolusi cetak, dan komposisi warna benar-benar presisi.',
    benefits: [
      'Mendukung ukuran custom: X-Banner, Roll Banner, backdrop & spanduk',
      'Warna dan skala tipografi dioptimalkan untuk keperluan cetak besar',
      'Fleksibel untuk acara kampus, organisasi, bisnis, maupun acara keluarga',
      'Koordinasi langsung & konfirmasi biaya lewat Chat Website atau WhatsApp',
    ],
    fileFormat: 'PDF/JPG Resolusi Tinggi Siap Cetak',
    howToUse:
      'Klik Chat Admin di Website atau Chat via WhatsApp. Sertakan jenis banner/spanduk, ukuran tepat (cm/meter), tema acara, materi teks, dan tenggat waktu agar admin dapat memberikan penawaran harga & estimasi selesai.',
    digitalFileUrl: '',
    imageUrl: '/src/assets/images/product_custom_banner_1797754090046.jpg',
    isCustomOrder: true,
    isBestSeller: false,
    isNewest: true,
    isFeatured: false,
    active: true,
  },
];

export const DELETED_DEFAULT_PRODUCT_IDS = ['sk-planner-skripsi-tracker'];

export const TESTIMONIALS = [
  {
    id: 't1',
    name: 'Nadia Kartika Putri',
    role: 'Mahasiswi Manajemen, Universitas Gadjah Mada',
    quote:
      'Sebelumnya butuh seharian merapikan slide sidang. Pakai Lavender Academic Slide Deck, semua alur presentasi selesai dalam dua jam dan dosen memuji kerapian visualnya.',
  },
  {
    id: 't2',
    name: 'Raka Pratama Wijaya',
    role: 'Fresh Graduate Teknik Informatika, Institut Teknologi Sepuluh Nopember',
    quote:
      'Template CV ATS dari StudyKit jelas dan tidak berlebihan. Setelah merapikan poin proyek mengikuti panduan di dalamnya, saya dapat undangan wawancara magang pertama dalam dua minggu.',
  },
  {
    id: 't3',
    name: 'Salsa Aulia Rahma',
    role: 'Mahasiswi Psikologi, Universitas Indonesia',
    quote:
      'Complete Student Starter Bundle benar-benar menghemat waktu satu semester. Dari planner mingguan di tablet sampai format laporan praktikum semuanya rapi dan selaras.',
  },
];

export const BENEFITS = [
  {
    number: '01',
    title: 'Akses Digital Instan',
    description: 'Setelah pembayaran terverifikasi admin, seluruh tautan unduhan langsung tersedia rapi di halaman Riwayat Pesanan.',
  },
  {
    number: '02',
    title: 'Mudah Disesuaikan',
    description: 'Semua template disusun dengan struktur rapi agar cepat diedit di PowerPoint, Canva, Google Docs, Word, maupun Notion.',
  },
  {
    number: '03',
    title: 'Harga Ramah Mahasiswa',
    description: 'Kualitas desain editorial dengan biaya terjangkau sekali bayar untuk pemakaian kuliah sepanjang semester.',
  },
  {
    number: '04',
    title: 'Dukungan Responsif',
    description: 'Tim StudyKit siap membantu lewat WhatsApp dan email apabila kamu mengalami kendala membuka atau mengedit file.',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Bagaimana cara menerima produk digital setelah memesan?',
    answer:
      'Setelah kamu membuat pesanan dan mengunggah referensi konfirmasi pembayaran (mode simulasi), admin StudyKit akan memverifikasi pesananmu. Begitu status berubah menjadi Terverifikasi atau Selesai, tautan file digital akan langsung tampil di halaman Riwayat Pesanan.',
  },
  {
    question: 'Apakah pembayaran di website ini memotong saldo sungguhan?',
    answer:
      'Tidak. Seluruh metode pembayaran (Transfer Bank, QRIS, GoPay, OVO, dan DANA) pada aplikasi ini berjalan sebagai simulasi pemesanan tanpa integrasi payment gateway sungguhan. Pesanan tidak otomatis berstatus lunas sebelum diverifikasi oleh admin.',
  },
  {
    question: 'Apakah semua template bisa diedit di HP atau tablet?',
    answer:
      'Bisa. Template PPT, CV, dan laporan dapat diedit lewat aplikasi Google Slides, Google Docs, atau Canva di ponsel/tablet. Untuk Planner Mahasiswa dan Catatan Digital, kamu dapat menggunakan aplikasi catatan PDF seperti GoodNotes, Notability, atau Xodo.',
  },
  {
    question: 'Bagaimana jika saya lupa nomor pesanan saya?',
    answer:
      'Selama kamu masuk menggunakan akun Google yang sama saat checkout, seluruh riwayat pesanan beserta nomor pesanan, status verifikasi, dan rincian produk akan selalu tersimpan di menu Riwayat Pesanan.',
  },
  {
    question: 'Apakah satu file bisa dipakai berulang untuk semester berikutnya?',
    answer:
      'Tentu. Semua template StudyKit bersifat sekali beli dan dapat diduplikasi untuk keperluan akademik pribadimu di berbagai mata kuliah maupun semester berikutnya.',
  },
  {
    question: 'Bagaimana cara menghubungi admin jika ada kendala?',
    answer:
      'Kamu dapat mengklik tombol WhatsApp di pojok kanan bawah atau mengunjungi halaman Kontak untuk terhubung langsung dengan tim dukungan StudyKit.',
  },
];

import React, { useState } from 'react';
import { ArrowRight, AtSign, ChevronDown, Mail, MessageCircle } from 'lucide-react';
import {
  DaisyIcon,
  FeaturedPlumPlanner,
  StarAccent,
  TiltCard3D,
  WavyDivider,
} from '../components/RetroDecor';
import { useStore } from '../context/StoreContext';
import { BENEFITS, FAQ_ITEMS } from '../data/seedData';
import { AppRoute, sanitizeWhatsapp } from '../types';

export const AboutPage: React.FC<{ navigate: (next: AppRoute) => void }> = ({ navigate }) => {
  const { siteContent } = useStore();

  const ribbonItems = [
    'TEMAN PRODUKTIF MAHASISWA',
    'DESAIN ESTETIK & MUDAH DIEDIT',
    'FORMAT LENGKAP SIAP PAKAI',
    'RAMAH KANTONG PELAJAR',
  ];

  const pillars: {
    label: string;
    displayTitle: string;
    description: string;
    bg: 'grid' | 'watercolor';
    titleStyle: 'pink3d' | 'plum';
  }[] = [
    {
      label: 'TERSTRUKTUR',
      displayTitle: 'Rapi & Fokus',
      description: 'Tata letak dirancang agar jadwal, catatan, dan laporan kuliah mudah dipindai.',
      bg: 'grid',
      titleStyle: 'pink3d',
    },
    {
      label: 'PRAKTIS',
      displayTitle: 'Siap Pakai',
      description: 'Tinggal ganti teks dan warna sesuai mata kuliah tanpa mulai dari halaman kosong.',
      bg: 'watercolor',
      titleStyle: 'plum',
    },
    {
      label: 'TERJANGKAU',
      displayTitle: 'Ramah Pelajar',
      description: 'Kualitas visual profesional dengan harga bersahabat dan paket bundling hemat.',
      bg: 'grid',
      titleStyle: 'pink3d',
    },
  ];

  return (
    <div className="overflow-x-clip">
      {/* === 1. HERO BAND (Graph-Paper Lavender + Wavy Plum Borders + 3D Framed Planner) === */}
      <WavyDivider topColor="#E6DEF7" bottomColor="#C7BBE8" strokeColor="#392B58" />
      <section className="bg-graph-lilac relative pt-6 pb-12 sm:pt-10 sm:pb-16 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 text-center lg:text-left relative z-10">
              <div className="inline-flex items-center gap-2 mb-3">
                <DaisyIcon className="w-7 h-7 animate-spin-slow" petalColor="#F6CFE7" centerColor="#8B74C9" />
                <span className="font-chunky text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-[#392B58]">
                  {siteContent.storeTagline}
                </span>
              </div>

              <h1 className="leading-[0.95] select-none">
                <span className="block font-retro text-[clamp(2.8rem,6.6vw,5rem)] text-3d-light tracking-wide">
                  TENTANG
                </span>
                <span className="block font-chunky font-bold text-[clamp(1.6rem,3.6vw,2.75rem)] text-[#392B58] uppercase tracking-wider mt-1">
                  StudyKit Store
                </span>
              </h1>

              <p className="mt-4 font-semibold text-base sm:text-lg text-[#392B58] max-w-xl mx-auto lg:mx-0">
                {siteContent.aboutTitle}
              </p>
              <p className="mt-1.5 text-sm sm:text-base text-[#493A6E] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                {siteContent.storeSlogan}
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
                <button
                  onClick={() => navigate({ page: 'catalog', category: 'Semua' })}
                  className="btn-3d-lilac px-8 py-3 rounded-full text-sm font-chunky font-bold uppercase tracking-wider inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>Jelajahi Produk</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => navigate({ page: 'contact' })}
                  className="btn-3d-primary px-7 py-3 rounded-full text-sm font-chunky font-bold uppercase tracking-wider whitespace-nowrap shrink-0"
                >
                  Hubungi Kami
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[360px]">
                <StarAccent
                  className="w-7 h-7 hidden sm:block absolute -top-4 -left-4 z-10 animate-float-gentle"
                  fill="#EFE9FD"
                />
                <DaisyIcon
                  className="w-10 h-10 hidden sm:block absolute -bottom-3 -right-3 z-10 animate-spin-slow drop-shadow-[2px_2px_0_#392B58]"
                  petalColor="#F6CFE7"
                  centerColor="#7B62B8"
                />
                <TiltCard3D maxTilt={9}>
                  <div className="aspect-square rounded-[28px] overflow-hidden border-[3px] border-[#392B58] shadow-[10px_12px_0_#392B58]">
                    <FeaturedPlumPlanner label="OUR STORY" subLabel="StudyKit Companion" />
                  </div>
                </TiltCard3D>
              </div>
            </div>
          </div>
        </div>
      </section>
      <WavyDivider topColor="#C7BBE8" bottomColor="#392B58" strokeColor="#392B58" />

      {/* === 2. SCROLLING BRAND VALUES RIBBON === */}
      <div className="bg-[#392B58] text-[#EFE9FD] py-3 overflow-hidden border-y-2 border-[#281D42]">
        <div className="animate-marquee flex items-center text-[11px] sm:text-xs font-chunky font-semibold tracking-[0.14em] uppercase">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1 ? true : undefined}
              className="flex items-center gap-10 pr-10 shrink-0"
            >
              {ribbonItems.map((text, idx) => (
                <span key={`${dup}-${idx}`} className="inline-flex items-center gap-10 whitespace-nowrap leading-none">
                  <span className="text-[#F3C7E4] text-xs" aria-hidden="true">✿</span>
                  <span>{text}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* === 3. STORY & PILLARS BAND (Lavender Canvas) === */}
      <section className="bg-[#E6DEF7] py-14 sm:py-20 relative">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-3xl mx-auto text-center mb-14 sm:mb-16">
            <h2 className="font-retro italic text-2xl sm:text-3xl text-[#392B58] tracking-wide mb-5 animate-float-gentle">
              HALO, KENALAN YUK!
            </h2>
            <div className="bg-[#FAF6FF] border-2 border-[#392B58] rounded-[24px] shadow-[6px_7px_0_#392B58] p-7 sm:p-10 relative">
              <StarAccent className="w-5 h-5 hidden sm:block absolute top-5 left-5" fill="#F3C7E4" />
              <StarAccent className="w-5 h-5 hidden sm:block absolute bottom-5 right-5" fill="#C7BBE8" />
              <p className="text-sm sm:text-base text-[#4B3C70] leading-relaxed">
                {siteContent.aboutBody}
              </p>
            </div>
          </div>

          <div className="text-center mb-10">
            <h2 className="font-retro text-[clamp(2.2rem,5.2vw,3.8rem)] text-3d-plum leading-[0.95] uppercase tracking-tight">
              NILAI KAMI
            </h2>
            <p className="font-script text-2xl sm:text-3xl text-[#392B58] -mt-1">
              dirancang khusus untuk kuliahmu
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
            {pillars.map((pillar) => (
              <TiltCard3D key={pillar.label} maxTilt={7}>
                <div className="h-full flex flex-col items-center text-center">
                  <div
                    className={`w-full aspect-[4/3] rounded-[22px] border-2 border-[#392B58] shadow-[5px_6px_0_#392B58] p-4 sm:p-5 flex items-center justify-center ${
                      pillar.bg === 'grid' ? 'bg-graph-soft' : 'bg-watercolor-blush'
                    }`}
                  >
                    <div className="w-full h-full rounded-[16px] bg-[#E8E0F8]/95 border-2 border-[#392B58] flex items-center justify-center p-4">
                      <span
                        className={`text-2xl sm:text-[28px] leading-tight font-retro ${
                          pillar.titleStyle === 'pink3d' ? 'text-3d-pink' : 'text-[#392B58]'
                        }`}
                      >
                        {pillar.displayTitle}
                      </span>
                    </div>
                  </div>
                  <p className="mt-4 font-chunky text-xs sm:text-sm font-bold text-[#392B58] tracking-wide uppercase">
                    {pillar.label}
                  </p>
                  <p className="mt-1.5 text-sm text-[#4B3C70] leading-relaxed max-w-xs">
                    {pillar.description}
                  </p>
                </div>
              </TiltCard3D>
            ))}
          </div>
        </div>
      </section>

      {/* === 4. BLUSH PINK KEUNGGULAN BAND === */}
      <WavyDivider topColor="#E6DEF7" bottomColor="#F1D8EA" strokeColor="#392B58" />
      <section className="bg-[#F1D8EA] py-14 sm:py-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="text-center lg:text-left mb-10 flex flex-col lg:flex-row lg:items-baseline justify-center lg:justify-start gap-2 lg:gap-4">
            <h2 className="font-retro italic text-[clamp(2.4rem,5vw,4rem)] text-3d-light leading-none tracking-wide">
              KENAPA
            </h2>
            <p className="font-script text-3xl sm:text-4xl text-[#392B58]">
              pilih StudyKit?
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BENEFITS.map((b) => (
              <TiltCard3D key={b.number} maxTilt={6}>
                <div className="h-full bg-[#FAF4FA] border-2 border-[#392B58] rounded-[22px] p-6 shadow-[5px_6px_0_#392B58] flex flex-col gap-2">
                  <span className="font-mono text-xs font-semibold text-[#6D4AFF] tabular-nums">
                    {b.number}.
                  </span>
                  <h3 className="font-chunky text-lg font-bold text-[#392B58] leading-snug">
                    {b.title}
                  </h3>
                  <p className="text-sm text-[#594780] leading-relaxed">
                    {b.description}
                  </p>
                </div>
              </TiltCard3D>
            ))}
          </div>
        </div>
      </section>

      {/* === 5. LAVENDER CTA BAND (Matches Home Feedback Footer Transition) === */}
      <WavyDivider topColor="#F1D8EA" bottomColor="#DFD6F4" strokeColor="#392B58" />
      <section className="bg-[#DFD6F4] py-14 sm:py-20 relative">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mx-auto bg-[#FAF6FF] border-[2.5px] border-[#392B58] rounded-[28px] shadow-[7px_8px_0_#392B58] p-8 sm:p-12 text-center relative">
            <StarAccent
              className="w-6 h-6 hidden sm:block absolute top-6 left-6 animate-float-gentle"
              fill="#F3C7E4"
            />
            <StarAccent
              className="w-6 h-6 hidden sm:block absolute bottom-6 right-6 animate-float-gentle"
              fill="#C7BBE8"
            />
            <DaisyIcon
              smiley
              className="w-16 h-16 mx-auto mb-4 drop-shadow-[0_3px_0_rgba(57,43,88,0.2)]"
              petalColor="#F3C7E4"
              centerColor="#A996E6"
              strokeColor="#392B58"
            />
            <p className="font-script text-xl sm:text-2xl text-[#594780]">mulai lebih rapi hari ini</p>
            <h2 className="font-retro text-[clamp(1.85rem,4.2vw,2.75rem)] text-3d-plum leading-tight mt-1">
              Siap Merapikan Kuliahmu?
            </h2>
            <p className="text-sm sm:text-base text-[#4B3C70] mt-3 max-w-md mx-auto leading-relaxed">
              {siteContent.storeSlogan}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <button
                onClick={() => navigate({ page: 'catalog', category: 'Semua' })}
                className="btn-3d-blush px-7 py-3 rounded-full text-sm font-chunky font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Jelajahi Produk</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate({ page: 'home' })}
                className="btn-3d-lilac px-7 py-3 rounded-full text-sm font-chunky font-bold whitespace-nowrap shrink-0"
              >
                Kembali ke Beranda
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { siteContent, showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const waHref = `https://wa.me/${sanitizeWhatsapp(siteContent.contactWhatsapp)}?text=${encodeURIComponent(
    `Halo StudyKit, nama saya ${name || 'Mahasiswa'}. ${message || 'Saya ingin bertanya mengenai produk digital StudyKit.'}`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    showToast('Pesan siap dikirim via WhatsApp atau email resmi StudyKit.', 'success');
    window.open(waHref, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12 lg:py-16">
      <div className="max-w-xl mb-10">
        <p className="text-xs font-medium text-[#6D4AFF] mb-1.5">Kontak</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F192E]">
          Hubungi Tim StudyKit
        </h1>
        <p className="text-sm text-[#5B526E] mt-2 leading-relaxed">
          Punya pertanyaan seputar format template, konfirmasi pesanan, atau paket bundling? Kami siap membantu.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#E4DCF2] rounded-2xl p-6 space-y-4">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 group"
            >
              <MessageCircle className="w-5 h-5 text-[#6D4AFF] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#1F192E] group-hover:text-[#6D4AFF]">
                  WhatsApp Layanan Pelanggan
                </p>
                <p className="text-xs text-[#5B526E] mt-0.5 font-mono">+{sanitizeWhatsapp(siteContent.contactWhatsapp)}</p>
              </div>
            </a>
            <div className="border-t border-[#EFEAF7] pt-4 flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#6D4AFF] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#1F192E]">Email</p>
                <p className="text-xs text-[#5B526E] mt-0.5">{siteContent.contactEmail}</p>
              </div>
            </div>
            <div className="border-t border-[#EFEAF7] pt-4 flex items-start gap-3">
              <AtSign className="w-5 h-5 text-[#6D4AFF] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#1F192E]">Media Sosial</p>
                <p className="text-xs text-[#5B526E] mt-0.5">
                  TikTok {siteContent.tiktokHandle}
                </p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#E4DCF2] rounded-2xl p-6 sm:p-8 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-[#1F192E]">Kirim Pesan Cepat</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1F192E] mb-1.5">Nama</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama kamu"
                className="w-full h-10 px-3.5 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#1F192E] mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full h-10 px-3.5 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1F192E] mb-1.5">Pesan</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tuliskan pertanyaan atau kendala pesananmu..."
              className="w-full p-3.5 rounded-lg border border-[#E4DCF2] bg-[#FAF8F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#6D4AFF]/30"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC] inline-flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Kirim via WhatsApp</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export const FaqPage: React.FC<{ navigate: (next: AppRoute) => void }> = ({ navigate }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-8">
      <div>
        <p className="text-xs font-medium text-[#6D4AFF] mb-1.5">Tanya Jawab</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F192E]">
          Pertanyaan yang Sering Diajukan
        </h1>
      </div>

      <div className="divide-y divide-[#E4DCF2] bg-white border border-[#E4DCF2] rounded-2xl overflow-hidden">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={idx}>
              <button
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 hover:bg-[#FAF8F5] transition-colors"
                aria-expanded={isOpen}
              >
                <span className="text-sm sm:text-base font-medium text-[#1F192E]">
                  {item.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#6D4AFF] shrink-0 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-[#5B526E] leading-relaxed animate-fade-in">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="text-center text-sm text-[#5B526E]">
        Masih butuh bantuan lain?{' '}
        <button
          onClick={() => navigate({ page: 'contact' })}
          className="text-[#6D4AFF] font-medium hover:underline"
        >
          Hubungi kami di halaman Kontak
        </button>
      </div>
    </div>
  );
};

export const HelpPage: React.FC<{ navigate: (next: AppRoute) => void }> = ({ navigate }) => (
  <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-8">
    <div>
      <p className="text-xs font-medium text-[#6D4AFF] mb-1.5">Pusat Bantuan</p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F192E]">
        Panduan Memesan di StudyKit
      </h1>
    </div>
    <div className="bg-white border border-[#E4DCF2] rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-[#5B526E] leading-relaxed">
      <div>
        <h2 className="font-semibold text-[#1F192E] mb-1">01. Pilih produk digital</h2>
        <p>Telusuri katalog berdasarkan kategori dan klik Detail Produk untuk memeriksa format file serta cara penggunaan sebelum membeli.</p>
      </div>
      <div>
        <h2 className="font-semibold text-[#1F192E] mb-1">02. Checkout &amp; dapatkan nomor pesanan</h2>
        <p>Masuk menggunakan akun Google, lengkapi nama, email, dan WhatsApp, lalu pilih metode pembayaran simulasi untuk mendapatkan nomor pesanan otomatis.</p>
      </div>
      <div>
        <h2 className="font-semibold text-[#1F192E] mb-1">03. Konfirmasi &amp; verifikasi admin</h2>
        <p>Kirim referensi pembayaran simulasi dari halaman Riwayat Pesanan. Admin akan memverifikasi dan memperbarui status pesananmu secara real-time.</p>
      </div>
      <div>
        <h2 className="font-semibold text-[#1F192E] mb-1">04. Akses &amp; unduh produk</h2>
        <p>Saat status berubah menjadi Terverifikasi atau Selesai, tombol Unduh akan aktif pada detail pesanan di Riwayat Pesanan.</p>
      </div>
      <div className="pt-4 border-t border-[#EFEAF7] flex flex-wrap gap-3">
        <button
          onClick={() => navigate({ page: 'orders' })}
          className="px-5 py-2.5 rounded-lg bg-[#6D4AFF] text-white text-sm font-medium hover:bg-[#5835EC]"
        >
          Cek Riwayat Pesanan
        </button>
        <button
          onClick={() => navigate({ page: 'faq' })}
          className="px-5 py-2.5 rounded-lg border border-[#E4DCF2] text-sm font-medium text-[#1F192E] hover:bg-[#F3EFFB]"
        >
          Baca FAQ
        </button>
      </div>
    </div>
  </div>
);

export const PrivacyPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-6">
    <div>
      <p className="text-xs font-medium text-[#6D4AFF] mb-1.5">Legal</p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F192E]">
        Kebijakan Privasi
      </h1>
    </div>
    <div className="bg-white border border-[#E4DCF2] rounded-2xl p-6 sm:p-8 space-y-5 text-sm text-[#5B526E] leading-relaxed">
      <p>
        StudyKit menghargai keamanan data pribadi setiap pelanggan. Data seperti nama, email, dan nomor WhatsApp hanya dikumpulkan untuk memproses pesanan, verifikasi pembayaran, dan pengiriman dukungan produk digital.
      </p>
      <p>
        Akses terhadap profil pelanggan dan riwayat pesanan dilindungi oleh aturan keamanan basis data Firebase sehingga hanya pemilik akun terkait dan administrator berwenang yang dapat membaca data tersebut.
      </p>
      <p>
        StudyKit menggunakan autentikasi Google Sign-In yang dikelola oleh Firebase Authentication dan tidak pernah menyimpan kata sandi pengguna dalam bentuk teks biasa.
      </p>
      <p>
        Data pelanggan tidak diperjualbelikan atau dibagikan kepada pihak ketiga untuk keperluan pemasaran tanpa persetujuan.
      </p>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12 lg:py-16 space-y-6">
    <div>
      <p className="text-xs font-medium text-[#6D4AFF] mb-1.5">Legal</p>
      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F192E]">
        Syarat &amp; Ketentuan
      </h1>
    </div>
    <div className="bg-white border border-[#E4DCF2] rounded-2xl p-6 sm:p-8 space-y-5 text-sm text-[#5B526E] leading-relaxed">
      <p>
        Seluruh produk digital yang tersedia di StudyKit diberikan dengan lisensi penggunaan pribadi untuk keperluan akademik, organisasi kampus, maupun karier pribadi.
      </p>
      <p>
        Pembeli tidak diperkenankan memperjualbelikan ulang, mendistribusikan secara publik, atau mengklaim karya template StudyKit sebagai produk komersial sendiri tanpa izin tertulis.
      </p>
      <p>
        Metode pembayaran yang tercantum pada versi aplikasi ini berjalan sebagai simulasi pemesanan. Pesanan tidak dianggap lunas hingga dikonfirmasi secara eksplisit oleh administrator.
      </p>
      <p>
        Karena sifat produk digital yang dapat langsung diakses setelah verifikasi, mohon periksa rincian format file pada halaman detail produk sebelum melakukan pemesanan.
      </p>
    </div>
  </div>
);

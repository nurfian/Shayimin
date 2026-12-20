import React, { useState } from 'react';
import { ArrowRight, Check, ShoppingBag } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { FeedbackSection } from '../components/FeedbackSection';
import {
  DaisyIcon,
  FeaturedPlumPlanner,
  HeroPlannerStack,
  TiltCard3D,
  WavyDivider,
} from '../components/RetroDecor';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { BENEFITS, BRAND_LOGO } from '../data/seedData';
import { AppRoute, formatIDR, ProductCategory } from '../types';

interface HomePageProps {
  navigate: (next: AppRoute) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ navigate }) => {
  const { products, siteContent, showToast } = useStore();
  const { addToCart, openCart } = useCart();
  const [featuredQty, setFeaturedQty] = useState(1);

  const featuredProduct =
    products.find((p) => p.id === 'sk-bundle-mahasiswa-complete') ||
    products.find((p) => p.isBestSeller) ||
    products[0];

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 3);
  const displayBest = bestSellers.length > 0 ? bestSellers : products.slice(0, 3);
  const customServices = products.filter((p) => p.isCustomOrder || p.category === 'Layanan Custom');
  const otherNewest = products.filter(
    (p) => p.isNewest && !displayBest.some((b) => b.id === p.id) && !p.isCustomOrder && p.category !== 'Layanan Custom'
  );
  const displayNew = [...customServices, ...otherNewest].slice(0, 3);

  const collections: {
    label: string;
    displayTitle: string;
    category: ProductCategory | 'Semua';
    bg: 'grid' | 'watercolor';
    titleStyle: 'pink3d' | 'plum';
  }[] = [
    {
      label: 'SEMUA PRODUK',
      displayTitle: 'Semua Produk',
      category: 'Semua',
      bg: 'grid',
      titleStyle: 'pink3d',
    },
    {
      label: 'PAKET BUNDLING',
      displayTitle: 'Hemat Bundling',
      category: 'Paket Bundling Mahasiswa',
      bg: 'watercolor',
      titleStyle: 'plum',
    },
    {
      label: 'TEMPLATE PPT',
      displayTitle: 'Template PPT',
      category: 'Template PPT',
      bg: 'watercolor',
      titleStyle: 'plum',
    },
    {
      label: 'LAYANAN CUSTOM',
      displayTitle: 'Custom Acara',
      category: 'Layanan Custom',
      bg: 'grid',
      titleStyle: 'pink3d',
    },
  ];

  const baseMarqueeItems = [
    siteContent.promoEnabled && siteContent.promoNotice
      ? siteContent.promoNotice.toUpperCase()
      : 'DISKON HEMAT PAKET BUNDLING 40 RB',
    'TEMPLATE PPT, CV & PLANNER',
    'UNDANGAN WEBSITE, POSTER & BANNER CUSTOM',
    'AKSES FILE DIGITAL INSTAN',
  ];

  const handleFeaturedAdd = () => {
    if (!featuredProduct) return;
    addToCart(featuredProduct, featuredQty);
    showToast(`${featuredQty}x "${featuredProduct.name}" ditambahkan ke keranjang.`, 'success');
    openCart();
  };

  const handleFeaturedBuy = () => {
    if (!featuredProduct) return;
    addToCart(featuredProduct, featuredQty);
    navigate({ page: 'checkout' });
  };

  return (
    <div className="overflow-x-clip">
      {/* === 1. HERO BAND (Graph-Paper Lavender + Wavy Plum Borders + 3D Tablets) === */}
      <WavyDivider topColor="#E6DEF7" bottomColor="#C7BBE8" strokeColor="#392B58" />
      <section className="bg-graph-lilac relative pt-6 pb-12 sm:pt-10 sm:pb-16 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Groovy 3D Display Text */}
            <div className="lg:col-span-7 text-center lg:text-left relative z-10">
              <div className="inline-flex items-center gap-2 mb-3">
                <DaisyIcon className="w-7 h-7 animate-spin-slow" petalColor="#F6CFE7" centerColor="#8B74C9" />
                <span className="font-chunky text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-[#392B58]">
                  {siteContent.storeTagline}
                </span>
              </div>

              <h1 className="leading-[0.95] select-none">
                <span className="block font-retro text-[clamp(3.1rem,7.2vw,5.4rem)] text-3d-light tracking-wide">
                  NEW
                </span>
                <span className="inline-flex items-center justify-center lg:justify-start gap-3 font-chunky font-bold text-[clamp(1.6rem,3.6vw,2.85rem)] text-[#392B58] uppercase tracking-wider mt-1.5">
                  <span>Collection StudyKit</span>
                  <span className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl border-2 border-[#392B58] bg-[#FBF7FE] shadow-[3px_4px_0_#392B58] overflow-hidden shrink-0 inline-flex items-center justify-center rotate-[4deg]">
                    <img
                      src={BRAND_LOGO}
                      alt="Logo StudyKit"
                      className="w-full h-full object-cover scale-[1.95]"
                    />
                  </span>
                </span>
              </h1>

              <p className="mt-4 font-semibold text-base sm:text-lg text-[#392B58] max-w-lg mx-auto lg:mx-0">
                {siteContent.bannerTitle}
              </p>
              <p className="mt-1.5 text-sm sm:text-base text-[#493A6E] max-w-lg mx-auto lg:mx-0 leading-relaxed">
                {siteContent.bannerSubtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
                <button
                  onClick={() => navigate({ page: 'catalog', category: 'Semua' })}
                  className="btn-3d-lilac px-8 py-3 rounded-full text-sm font-chunky font-bold uppercase tracking-wider inline-flex items-center gap-2"
                >
                  <span>Jelajahi Produk</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    const el = document.getElementById('koleksi-kami');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="btn-3d-primary px-7 py-3 rounded-full text-sm font-chunky font-bold uppercase tracking-wider"
                >
                  Lihat Koleksi
                </button>
              </div>
            </div>

            {/* Right Floating 3D Planner Tablets */}
            <div className="lg:col-span-5">
              <HeroPlannerStack onExplore={() => navigate({ page: 'catalog', category: 'Planner Mahasiswa' })} />
            </div>
          </div>
        </div>
      </section>
      <WavyDivider topColor="#C7BBE8" bottomColor="#392B58" strokeColor="#392B58" />

      {/* === 2. SCROLLING MARQUEE PROMO TICKER === */}
      <div className="bg-[#392B58] text-[#EFE9FD] py-3 overflow-hidden border-y-2 border-[#281D42]">
        <div className="animate-marquee flex items-center text-[11px] sm:text-xs font-chunky font-semibold tracking-[0.14em] uppercase">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1 ? true : undefined}
              className="flex items-center gap-10 pr-10 shrink-0"
            >
              {baseMarqueeItems.map((text, idx) => (
                <span key={`${dup}-${idx}`} className="inline-flex items-center gap-10 whitespace-nowrap leading-none">
                  <span className="text-[#F3C7E4] text-xs" aria-hidden="true">✿</span>
                  <span>{text}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* === 3. "HELLO THERE!" INTRO BAND === */}
      <section id="koleksi-kami" className="bg-[#E6DEF7] py-14 sm:py-20 relative">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
            <h2 className="font-retro italic text-2xl sm:text-3xl text-[#392B58] tracking-wide mb-3 animate-float-gentle">
              HALO MAHASISWA!
            </h2>
            <p className="text-sm sm:text-base text-[#4B3C70] leading-relaxed">
              {siteContent.storeSlogan} Jelajahi koleksi planner digital, template PPT, CV ramah ATS, catatan Cornell, dan format laporan akademik yang siap mempercantik tugas kuliahmu.
            </p>
          </div>

          {/* === 4. "CHECK OUT our collections" === */}
          <div className="text-center mb-10">
            <h2 className="font-retro text-[clamp(2.2rem,5.4vw,4rem)] text-3d-plum leading-[0.95] uppercase tracking-tight">
              CHECK OUT
            </h2>
            <p className="font-script text-2xl sm:text-3xl text-[#392B58] -mt-1">
              koleksi unggulan kami
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
            {collections.map((col) => (
              <TiltCard3D key={col.label} maxTilt={8}>
                <button
                  onClick={() => navigate({ page: 'catalog', category: col.category })}
                  className="group w-full text-center focus-visible:outline-none"
                >
                  <div
                    className={`aspect-square rounded-[22px] border-2 border-[#392B58] shadow-[5px_6px_0_#392B58] group-hover:shadow-[8px_9px_0_#392B58] p-4 sm:p-5 flex items-center justify-center transition-all ${
                      col.bg === 'grid' ? 'bg-graph-soft' : 'bg-watercolor-blush'
                    }`}
                  >
                    <div className="w-full h-full rounded-[16px] bg-[#E8E0F8]/95 border-2 border-[#392B58] flex items-center justify-center p-3 group-hover:scale-[1.03] transition-transform">
                      <span
                        className={`text-xl sm:text-2xl lg:text-[26px] leading-tight font-retro ${
                          col.titleStyle === 'pink3d' ? 'text-3d-pink' : 'text-[#392B58]'
                        }`}
                      >
                        {col.displayTitle}
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 font-chunky text-xs sm:text-sm font-bold text-[#392B58] tracking-wide uppercase inline-flex items-center gap-1 group-hover:text-[#6D4AFF]">
                    <span>{col.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </p>
                </button>
              </TiltCard3D>
            ))}
          </div>
        </div>
      </section>

      {/* === 5. "SHOP the sale!" BLUSH PINK SHOWCASE BAND === */}
      <WavyDivider topColor="#E6DEF7" bottomColor="#F1D8EA" strokeColor="#392B58" />
      <section className="bg-[#F1D8EA] py-12 sm:py-16 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="text-center lg:text-left mb-10 flex flex-col lg:flex-row lg:items-baseline justify-center lg:justify-start gap-2 lg:gap-4">
            <h2 className="font-retro italic text-[clamp(2.6rem,5.5vw,4.25rem)] text-3d-light leading-none tracking-wide">
              SHOP
            </h2>
            <p className="font-script text-3xl sm:text-4xl text-[#392B58]">
              produk paling laris!
            </p>
          </div>

          {/* Contiguous Featured Product Module (Exact Pink Split Mockup) */}
          {featuredProduct && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-16">
              <div className="lg:col-span-6">
                <TiltCard3D maxTilt={9}>
                  <button
                    onClick={() => navigate({ page: 'product', productId: featuredProduct.id })}
                    className="w-full aspect-[4/3] sm:aspect-square max-w-[460px] mx-auto block rounded-[28px] overflow-hidden border-[3px] border-[#392B58] shadow-[10px_12px_0_#392B58]"
                    aria-label={`Lihat ${featuredProduct.name}`}
                  >
                    <FeaturedPlumPlanner
                      label="STUDENT BUNDLE"
                      subLabel="5-in-1 Digital Kit"
                    />
                  </button>
                </TiltCard3D>
              </div>

              <div className="lg:col-span-6 space-y-5 max-w-lg mx-auto lg:mx-0">
                <div className="space-y-2">
                  <p className="text-xs font-chunky font-bold uppercase tracking-wider text-[#6C4B7E]">
                    {featuredProduct.category} · Paling Hemat
                  </p>
                  <h3 className="font-chunky text-3xl sm:text-4xl font-bold text-[#392B58] uppercase leading-tight">
                    {featuredProduct.name}
                  </h3>
                  <div className="flex items-center gap-3 pt-1">
                    {featuredProduct.originalPrice && (
                      <span className="font-mono text-sm text-[#7B628A] line-through tabular-nums">
                        {formatIDR(featuredProduct.originalPrice)}
                      </span>
                    )}
                    <span className="font-mono text-2xl font-semibold text-[#392B58] tabular-nums">
                      {formatIDR(featuredProduct.price)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#392B58] text-[#FBF7FE] text-[10px] font-semibold">
                      Promo
                    </span>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-[#4B3A66] leading-relaxed">
                  {featuredProduct.shortDescription}
                </p>

                <ul className="space-y-1.5 text-sm text-[#392B58]">
                  {featuredProduct.benefits.slice(0, 3).map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#392B58] shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                {/* Quantity Stepper */}
                <div className="pt-1 flex items-center gap-4">
                  <span className="text-xs font-semibold text-[#392B58]">Jumlah</span>
                  <div className="inline-flex items-center rounded-full border-2 border-[#392B58] bg-[#FAF4FA] shadow-[0_3px_0_#392B58]">
                    <button
                      onClick={() => setFeaturedQty((q) => Math.max(1, q - 1))}
                      className="w-9 h-9 font-bold text-[#392B58] hover:bg-[#EBD2E4] rounded-l-full transition-colors"
                      aria-label="Kurangi jumlah"
                    >
                      −
                    </button>
                    <span className="w-9 text-center font-mono text-sm font-semibold text-[#392B58] tabular-nums">
                      {featuredQty}
                    </span>
                    <button
                      onClick={() => setFeaturedQty((q) => Math.min(20, q + 1))}
                      className="w-9 h-9 font-bold text-[#392B58] hover:bg-[#EBD2E4] rounded-r-full transition-colors"
                      aria-label="Tambah jumlah"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Pill 3D CTAs */}
                <div className="space-y-3 pt-2 max-w-sm">
                  <button
                    onClick={handleFeaturedAdd}
                    className="w-full btn-3d-blush py-3 rounded-full text-sm font-chunky font-bold inline-flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Tambah ke Keranjang</span>
                  </button>
                  <button
                    onClick={handleFeaturedBuy}
                    className="w-full btn-3d-lilac py-3 rounded-full text-sm font-chunky font-bold"
                  >
                    Beli Sekarang · {formatIDR(featuredProduct.price * featuredQty)}
                  </button>
                  <button
                    onClick={() => navigate({ page: 'product', productId: featuredProduct.id })}
                    className="text-xs font-semibold text-[#392B58] hover:underline inline-flex items-center gap-1 pt-1"
                  >
                    <span>Lihat detail lengkap</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 3-Column Best Seller Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {displayBest.map((product) => (
              <ProductCard key={product.id} product={product} navigate={navigate} />
            ))}
          </div>

          {/* 4-column Keunggulan StudyKit */}
          <div className="mt-16 pt-12 border-t-2 border-[#392B58]/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BENEFITS.map((item) => (
              <div
                key={item.number}
                className="bg-[#FAF4FA] border-2 border-[#392B58] rounded-2xl p-5 shadow-[4px_4px_0_#392B58] hover:-translate-y-1 transition-transform"
              >
                <span className="font-mono text-xs font-semibold text-[#6D4AFF]">{item.number}.</span>
                <h3 className="font-chunky text-base font-bold text-[#392B58] mt-1">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#594780] mt-1.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* === 6. NEW ARRIVALS (Soft Cream-Lilac) === */}
      <WavyDivider topColor="#F1D8EA" bottomColor="#F3EEFC" strokeColor="#392B58" />
      <section className="bg-[#F3EEFC] py-14 sm:py-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <p className="font-script text-xl text-[#594780]">baru ditambahkan</p>
              <h2 className="font-retro text-3xl sm:text-4xl text-3d-plum uppercase">Produk Terbaru</h2>
            </div>
            <button
              onClick={() => navigate({ page: 'catalog', category: 'Semua' })}
              className="btn-3d-lilac px-5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {displayNew.map((product) => (
              <ProductCard key={product.id} product={product} navigate={navigate} />
            ))}
          </div>
        </div>
      </section>

      {/* === 7. "customer FEEDBACK" BAND (Live Firestore Reviews, Clean Empty State) === */}
      <WavyDivider topColor="#F3EEFC" bottomColor="#DFD6F4" strokeColor="#392B58" />
      <FeedbackSection />
    </div>
  );
};
